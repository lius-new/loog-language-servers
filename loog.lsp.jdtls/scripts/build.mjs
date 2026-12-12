// Packages the pinned Eclipse JDT LS distribution and the Loog WASM client.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import * as tar from 'tar';
import {execFileSync} from 'node:child_process';
import {prepareSdk} from './sdk.mjs';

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

const pin = JSON.parse(fs.readFileSync(path.join(here, 'pins.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(here, 'manifest.json'), 'utf8'));
const component = buildClient(here);
const dist = path.join(here, 'dist');
const packageRoot = path.join(dist, 'package');
const folder = path.join(packageRoot, manifest.id);
const server = path.join(folder, 'server');
const downloads = path.join(here, '.work', 'downloads');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

async function download({url, sha256}) {
  const destination = path.join(downloads, sha256);
  if (fs.existsSync(destination) && hash(fs.readFileSync(destination)) === sha256) return destination;
  if (new URL(url).protocol !== 'https:') throw new Error(`Only HTTPS downloads are allowed: ${url}`);
  const response = await fetch(url, {signal: AbortSignal.timeout(1800000)});
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (hash(bytes) !== sha256) throw new Error(`${url}: SHA-256 mismatch`);
  fs.mkdirSync(downloads, {recursive: true});
  fs.writeFileSync(destination + '.partial', bytes);
  fs.renameSync(destination + '.partial', destination);
  return destination;
}

const archive = await download(pin);
fs.rmSync(packageRoot, {recursive: true, force: true});
fs.mkdirSync(server, {recursive: true});
await tar.x({file: archive, cwd: server, strict: true, filter: (_, entry) => (
  entry.type === 'File' || entry.type === 'Directory'
)});
if (!fs.statSync(path.join(server, pin.launcher)).isFile()) throw new Error('Missing Equinox launcher');
for (const name of ['config_linux', 'config_linux_arm', 'config_mac', 'config_mac_arm', 'config_win']) {
  if (!fs.statSync(path.join(server, name, 'config.ini')).isFile()) throw new Error(`Missing ${name}/config.ini`);
}
for (const file of ['manifest.json', 'README.md', 'CHANGELOG.md', 'icon.svg', 'launch.mjs']) {
  fs.copyFileSync(path.join(here, file), path.join(folder, file));
}
fs.cpSync(path.join(here, 'languages'), path.join(folder, 'languages'), {recursive: true});
fs.copyFileSync(component, path.join(folder, 'extension.wasm'));
clientNotices(folder, here);
for (const [name, license] of Object.entries(pin.licenses)) {
  fs.copyFileSync(await download(license), path.join(folder, 'licenses', name));
}
fs.writeFileSync(path.join(folder, 'PROVENANCE.md'),
  `# Eclipse JDT LS ${pin.version}\n\nUpstream: ${pin.url}\nSHA-256: ${pin.sha256}\n`);
const names = fs.readdirSync(folder, {recursive: true, withFileTypes: true}).filter(entry => entry.isFile())
  .map(entry => path.relative(folder, path.join(entry.parentPath, entry.name)).split(path.sep).join('/')).sort();
const output = path.join(dist, `${manifest.id}-${manifest.version}-any.loogext`);
await tar.c({file: output, cwd: packageRoot, gzip: {level: 9}, portable: true, mtime: new Date(0), noDirRecurse: true},
  [manifest.id, ...names.map(name => `${manifest.id}/${name}`)]);
console.log(`Wrote ${path.relative(here, output)}`);
