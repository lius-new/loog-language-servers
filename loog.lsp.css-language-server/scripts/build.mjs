// Builds loog.lsp.css-language-server into dist/loog.lsp.css-language-server-<version>-any.loogext.
//   npm ci && node scripts/build.mjs
// The server's own packages are in payload/ (package.json and its lock file, which
// pins every dependency by integrity hash). They are installed without running
// any lifecycle script. Client sources stay in this repository; LOOG_SOURCE
// selects the general Loog SDK used to compile the extension's WASM.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import * as tar from 'tar';
import {prepareSdk} from './sdk.mjs';

const FILES = ['manifest.json', 'README.md', 'CHANGELOG.md', 'icon.svg'];

const here = path.resolve(import.meta.dirname, '..');
const runIn = (command, args, env, cwd) => execFileSync(command, args, {cwd, env, stdio: 'inherit', windowsHide: true});

// Compile the client to a core module, then encode it as a component.
function buildClient(root) {
  const loog = prepareSdk(root, process.env.LOOG_SOURCE);
  const world = fs.readFileSync(path.join(loog, 'wit/loog-extension/world.wit'), 'utf8');
  if (!fs.existsSync(path.join(loog, 'wit/loog-extension/deps/service/world.wit')) ||
      !world.includes('import loog:service/status@0.1.0;') || !world.includes('import loog:service/findings@0.1.0;'))
    throw new Error('This client requires loog:service/status@0.1.0 and loog:service/findings@0.1.0; set LOOG_SOURCE to a Loog checkout that has them');
  const env = {...process.env, LOOG_SOURCE: loog};
  const name = /^name\s*=\s*"([^"]+)"/m.exec(fs.readFileSync(path.join(root, 'Cargo.toml'), 'utf8'))?.[1];
  if (!name) throw new Error('Missing Rust package name');
  runIn('cargo', ['build', '--locked', '--release', '--target', 'wasm32-unknown-unknown'], env, root);
  const target = process.env.CARGO_TARGET_DIR ? path.resolve(root, process.env.CARGO_TARGET_DIR) : path.join(root, 'target');
  const output = path.join(root, '.work', 'client/extension.wasm');
  fs.mkdirSync(path.dirname(output), {recursive: true});
  runIn('cargo', ['run', '--manifest-path', path.join(root, 'componentize/Cargo.toml'), '--locked', '--release', '--',
    path.join(target, 'wasm32-unknown-unknown/release', name.replaceAll('-', '_') + '.wasm'), output], env, root);
  return output;
}

// Licenses of the client and of every Rust crate compiled into it.
function clientNotices(folder, root) {
  const clientManifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  const licenses = path.join(folder, 'licenses');
  fs.mkdirSync(licenses, {recursive: true});
  for (const name of ['LICENSE-MIT', 'LICENSE-APACHE']) fs.copyFileSync(path.join(root, name), path.join(licenses, `loog-client-${name}`));
  const own = path.join(root, 'Cargo.toml');
  const metadata = JSON.parse(execFileSync('cargo', ['metadata', '--manifest-path', own, '--locked', '--format-version', '1',
    '--filter-platform', 'wasm32-unknown-unknown'], {cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28}));
  const notices = [];
  for (const pkg of metadata.packages) {
    if (path.resolve(pkg.manifest_path) === path.resolve(own)) continue;
    const source = path.dirname(pkg.manifest_path);
    const files = fs.readdirSync(source, {withFileTypes: true}).filter(entry => entry.isFile() && /^(LICENSE|COPYING|NOTICE)([.-]|$)/i.test(entry.name));
    if (!files.length) throw new Error(`Missing redistribution notices for ${pkg.name}`);
    const destination = path.join(licenses, 'rust', `${pkg.name}-${pkg.version}`);
    fs.mkdirSync(destination, {recursive: true});
    for (const file of files) fs.copyFileSync(path.join(source, file.name), path.join(destination, file.name));
    notices.push(`${pkg.name} ${pkg.version}: ${pkg.license ?? 'see included license'}; ${pkg.repository ?? 'https://crates.io/crates/' + pkg.name}`);
  }
  fs.writeFileSync(path.join(licenses, 'CLIENT-NOTICES.txt'),
    'Private Rust component: MIT OR Apache-2.0.\n' +
    (clientManifest.repository ? `Source: ${clientManifest.repository}\n` : '') +
    'The component contains no JavaScript engine. Rust dependency licenses are included below licenses/rust.\n' +
    'Status icons: Material Design Icons by Pictogrammers (https://github.com/Templarian/MaterialDesign), Apache-2.0; see loog-client-LICENSE-APACHE.\n\n' +
    notices.sort().join('\n') + '\n');
}

const component = buildClient(here);
const manifest = JSON.parse(fs.readFileSync(path.join(here, 'manifest.json'), 'utf8'));
const work = path.join(here, '.work'), dist = path.join(here, 'dist');

// The package folder, named after the extension.
const folder = path.join(dist, 'package', manifest.id);
fs.rmSync(path.join(dist, 'package'), {recursive: true, force: true});
fs.mkdirSync(folder, {recursive: true});
for (const file of FILES) fs.copyFileSync(path.join(here, file), path.join(folder, file));
fs.cpSync(path.join(here, 'languages'), path.join(folder, 'languages'), { recursive: true });
fs.copyFileSync(component, path.join(folder, 'extension.wasm'));
clientNotices(folder, here);

// The lock file is the only source of versions.
const install = path.join(work, 'payload');
fs.rmSync(install, {recursive: true, force: true});
fs.mkdirSync(install, {recursive: true});
for (const name of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(here, 'payload', name), path.join(install, name));
const windows = process.platform === 'win32';
execFileSync(windows ? 'npm.cmd' : 'npm', ['ci', '--ignore-scripts', '--omit=dev', '--no-audit', '--no-fund', '--no-bin-links'],
  {cwd: install, stdio: 'inherit', shell: windows, env: {...process.env, npm_config_update_notifier: 'false'}});
fs.cpSync(path.join(install, 'node_modules'), path.join(folder, 'node_modules'), {recursive: true});
// COMPAT(css-validation-null-settings): vscode-langservers-extracted 4.10.0
// forwards null for an unconfigured CSS section, which breaks linting. Use the
// upstream defaults in that case. Remove this when the pinned server handles
// null settings itself. No removal version is scheduled.
const cssServer = path.join(folder, 'node_modules/vscode-langservers-extracted/lib/css-language-server/cssServer.js');
const cssSource = fs.readFileSync(cssServer, 'utf8');
const validation = 'doValidation(textDocument, stylesheet, settings)';
if (cssSource.split(validation).length !== 2) throw new Error('Unexpected CSS validation call in the pinned server');
fs.writeFileSync(cssServer, cssSource.replace(validation, 'doValidation(textDocument, stylesheet, settings ?? undefined)'));

const locked = JSON.parse(fs.readFileSync(path.join(install, 'package-lock.json'), 'utf8')).packages;
const list = Object.entries(locked).filter(([name, entry]) => name && !entry.link)
  .map(([name, entry]) => `- ${name.replace(/^node_modules\//, '')} ${entry.version} ${entry.integrity}`).sort();
fs.writeFileSync(path.join(folder, 'PROVENANCE.md'), `# ${manifest.name}\n\nPackages (${list.length}), locked by integrity:\n${list.join('\n')}\n`);

// A .loogext is a gzip tar whose one root folder is the extension id.
const output = path.join(dist, `${manifest.id}-${manifest.version}-any.loogext`);
const names = fs.readdirSync(folder, {recursive: true, withFileTypes: true}).filter(entry => entry.isFile())
  .map(entry => path.relative(folder, path.join(entry.parentPath, entry.name)).split(path.sep).join('/')).sort();
await tar.c({file: output, cwd: path.dirname(folder), gzip: {level: 9}, portable: true, mtime: new Date(0), noDirRecurse: true},
  [manifest.id, ...names.map(name => `${manifest.id}/${name}`)]);
console.log(`Wrote ${path.relative(here, output)}`);
