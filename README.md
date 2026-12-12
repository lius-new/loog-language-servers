# Loog language server extensions

The language-server extensions for Loog, one folder each (`loog.lsp.<name>/`).

**Every folder is a complete project of its own.** It has its own `manifest.json`,
documents, `package.json`, build script (`scripts/build.mjs`), release script, and its own
copy of the Rust language client (`src/`, `build.rs`, `componentize/`). Nothing is shared
between folders, on purpose: a folder can be copied into a repository of its own and keeps
working, and a change to one folder can never change another. The client is therefore
duplicated in every folder.

## Work on one extension

A Loog checkout supplies the extension interface and a Rust crate the client uses. Each
folder's `loog-source.toml` pins the commit it builds against; locally, point `LOOG_SOURCE`
at a checkout that has it.

```sh
cd loog.lsp.gopls
npm ci
node --test scripts/register.test.mjs
LOOG_SOURCE=/path/to/loog node scripts/test.mjs         # the Rust tests
LOOG_SOURCE=/path/to/loog node scripts/build.mjs [platform…]
```

The build needs Rust with the `wasm32-unknown-unknown` target, and Go for `loog.lsp.gopls`.
Packages land in the folder's `dist/`.

## Release one extension

Each extension has its own version and its own release. Raise `version` in the folder's
`manifest.json`, add an entry to its `CHANGELOG.md`, merge, then tag the commit with the
extension id, `-v` and the version:

```sh
git tag -a loog.lsp.gopls-v0.1.12 -m "loog.lsp.gopls 0.1.12"
git push origin loog.lsp.gopls-v0.1.12
```

Push tags one at a time: GitHub starts no workflow when more than three tags arrive in one
push. The release workflow runs the folder's tests, builds its packages for every platform,
publishes them as a GitHub release and opens a pull request on the registry
(`lius-new/loog-extensions`) that lists the version. The registry checks the pull request;
merging it publishes the new index. This needs the repository secret `REGISTRY_TOKEN`,
which may open pull requests on the registry.

## Move a folder out

Copy the folder to a new repository. Add `.github/workflows/` from a single-extension
project (for example `lius-new/loog-lsp-rust-analyzer`), whose tag is `v<version>`; change
the one tag check at the `options.tag` line of the folder's `scripts/register.mjs` to match.

## Continuous integration

`ci.yml` builds only the folders a change touches, each in its own job: the release script
tests, the Python helper tests, the Rust tests, and one package. A change to the workflows,
or a manual run, builds every folder.
