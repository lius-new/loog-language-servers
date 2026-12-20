# Changelog

## Unreleased

- Built against the Loog interface where a code action can name a group and a text edit can be a snippet. Loog builds before that change do not load this version.

## 0.1.12

- The extension no longer carries the code of other languages; what it does did not change.

## 0.1.11

- The extension now lives in the loog-language-servers repository, in its own folder with its own copy of the language client, and is registered from there; what it contains did not change.

## 0.1.6

- Removed the upper bound from the supported Loog version range; the extension itself did not change.

## 0.1.5

- Files outside every open folder, such as the source of a dependency, are read through the language server that named them. No new server is started for them.

## 0.1.4

- Declared Markdown hover support so hover text keeps code blocks and structure.

## 0.1.3

- Rebuilt with the shared language client updated for provider-owned workspaces.

## 0.1.2

- Rebuilt with the expanded shared language client configuration.

## 0.1.1

- Rebuilt with the expanded shared language client configuration.

## 0.1.0

- Added a Loog WASM client for HTML language services.
