# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## 0.1.1 - 2026-12-04

Fixed: the npm page shows the English README (translations moved to i18n/)

## [0.1.0] - 2026-12-04

### Added

- `escape(string)`: output identical to `RegExp.escape` (ECMAScript 2025,
  section 22.2.5.1). Uses the native function when the engine has a
  conforming one, and a portable implementation otherwise.
- `install()`: defines `RegExp.escape` when it is missing, never replaces it.
- Native detection with a probe string, so engines whose built in disagrees
  with the spec (Bun 1.3 escapes some code points above U+FFFF) get the
  portable implementation.
- ESM and CommonJS builds, TypeScript declarations.
