# Contributing

Thanks for helping. escapecat is small on purpose: one function that must
match the specification exactly, plus `install()`.

## Setup

```sh
git clone https://github.com/kwy404/escapecat.git
cd escapecat
npm test
```

There are no dependencies to install. Node 18 or newer is enough; Node 24 or
newer also runs the cross checks against the native `RegExp.escape`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm test` | builds `dist/` and runs every test with `node:test` |
| `npm run coverage` | the same, with a coverage report |
| `npm run bench` | benchmarks (see `bench/run.mjs` for the optional alternatives) |
| `npm run size` | size of the ESM entry, raw and compressed |
| `npm run site` | rebuilds `docs/` from `site/` and the source |
| `npm run icons` | re-renders `site/icons.json` from glyphfox (set `GLYPHFOX_DIR`) |
| `npm run og` | renders `docs/og.png` from `docs/og.svg` with a local Chrome or Edge (set `CHROME` if needed) |
| `npm run serve` | serves `docs/` on http://localhost:8080 |

## Rules

- Behavior changes must cite the specification section they follow and come
  with tests. If the running Node has a native `RegExp.escape`, the tests
  compare against it over every code point.
- No runtime dependencies.
- Plain ASCII in code comments and docs.
- Keep `index.d.ts` in sync with `src/index.js`.

## Releasing

Update `CHANGELOG.md` and the version in `package.json`, then `npm publish`
(the `prepublishOnly` script builds and tests first).
