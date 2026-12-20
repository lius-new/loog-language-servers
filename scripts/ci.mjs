// Runs .github/workflows/ci.yml locally, one folder at a time.
//   node scripts/ci.mjs                  folders changed against origin/main (or dirty)
//   node scripts/ci.mjs --all            every loog.lsp.* folder
//   node scripts/ci.mjs loog.lsp.gopls   the named folders
// Steps per folder: npm ci, release script tests, Python tests (when the folder has
// them and Python exists), Rust tests, then a package build.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);

function run(cmd, cmdArgs, cwd, quiet = false) {
  const exe = process.platform === 'win32' && cmd === 'npm' ? 'npm.cmd' : cmd;
  return spawnSync(exe, cmdArgs, {cwd, stdio: quiet ? 'pipe' : 'inherit', encoding: 'utf8'});
}

function git(...a) {
  const r = run('git', a, root, true);
  return r.status === 0 ? r.stdout : '';
}

function allFolders() {
  return fs.readdirSync(root).filter((f) => f.startsWith('loog.lsp.') && fs.statSync(path.join(root, f)).isDirectory()).sort();
}

function plan() {
  const named = args.filter((a) => !a.startsWith('--'));
  if (named.length) return named.map((f) => f.replace(/[\\/]+$/, ''));
  if (args.includes('--all')) return allFolders();
  const files = (git('diff', '--name-only', 'origin/main') + git('ls-files', '--others', '--exclude-standard')).split('\n');
  if (files.some((f) => f.startsWith('.github/') || f.startsWith('scripts/'))) return allFolders();
  const hit = new Set();
  for (const f of files) {
    const m = /^(loog\.lsp\.[^/]+)\//.exec(f);
    if (m && fs.existsSync(path.join(root, m[1]))) hit.add(m[1]);
  }
  return [...hit].sort();
}

function findPython() {
  for (const c of process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python']) {
    const r = run(c, ['--version'], root, true);
    // The Windows Store stub exits non-zero and prints nothing useful.
    if (r.status === 0 && /Python 3/.test(`${r.stdout}${r.stderr}`)) return c;
  }
  return null;
}

const python = findPython();
const folders = plan();
if (!folders.length) {
  console.log('No folder changed; nothing to run. Use --all or name a folder.');
  process.exit(0);
}
console.log(`Folders: ${folders.join(', ')}`);

const results = [];
for (const folder of folders) {
  const dir = path.join(root, folder);
  if (!fs.existsSync(dir)) {
    results.push([folder, 'missing', 'folder does not exist']);
    continue;
  }
  const exists = (p) => fs.existsSync(path.join(dir, p));
  const steps = [];
  if (!exists('node_modules')) steps.push(['npm ci', 'npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund']]);
  steps.push(['release script tests', 'node', ['--test', 'scripts/register.test.mjs']]);
  if (exists('environment_tools_test.py')) {
    if (python) steps.push(['python tests', python, ['environment_tools_test.py']]);
    else results.push([folder, 'skipped', 'python tests: no Python 3 installed']);
  }
  steps.push(['rust tests', 'node', ['scripts/test.mjs']]);
  const buildsPerPlatform = ['scripts/build.mjs', 'pins.json'].some((f) => exists(f) && fs.readFileSync(path.join(dir, f), 'utf8').includes('"linux-x86_64"'));
  steps.push(['build a package', 'node', buildsPerPlatform ? ['scripts/build.mjs', 'linux-x86_64'] : ['scripts/build.mjs']]);

  let failed = null;
  for (const [name, cmd, cmdArgs] of steps) {
    console.log(`\n=== ${folder}: ${name}`);
    const r = run(cmd, cmdArgs, dir);
    if (r.status !== 0) {
      failed = name;
      break;
    }
  }
  results.push([folder, failed ? 'FAILED' : 'ok', failed ?? '']);
}

console.log('\n=== Summary');
for (const [folder, status, note] of results) console.log(`${status.padEnd(8)} ${folder}${note ? `  (${note})` : ''}`);
process.exit(results.some(([, s]) => s === 'FAILED' || s === 'missing') ? 1 : 0);
