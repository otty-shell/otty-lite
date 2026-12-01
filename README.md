# OTTY Lite

Building blocks to draw OTTY in a web page: a React copy of the OTTY kit
components, the window frame and the terminal widget, with the same names,
sizes and colors as the Rust originals in
[otty](https://github.com/otty-shell/otty). The website builds its screens and
animated Scenes from them, and UI prototypes build theirs; those live in the
projects that use them, not here.

The package ships its sources (TypeScript, JSX, CSS, fonts) and is not built
here: the project that installs it compiles it with its own bundler.

## Install

```sh
npm install github:otty-shell/otty-lite#v0.1.1
```

React 19 is a peer dependency. In Astro (or any Vite project), let Vite
compile the package for the server too:

```js
// astro.config.mjs
export default defineConfig({
  vite: { ssr: { noExternal: ["otty-lite"] } },
});
```

## Use

```tsx
import { Icon, Kbd } from "otty-lite/kit";
import { TerminalPane } from "otty-lite/terminal";
import "otty-lite/generated/tokens.css";
import "otty-lite/kit/fonts.css";
```

`otty-lite/kit` and `otty-lite/terminal` are the entry points. Any other file
is reachable by its path under `src/`, extension included:
`otty-lite/kit/Card.tsx`, `otty-lite/kit/layout.mjs`,
`otty-lite/generated/tokens.json`.

| Folder | What |
| --- | --- |
| `src/kit` | The kit components (`otty-ui-kit`, one file per Rust component) and the window frame (`OttyWindow`). See `src/kit/README.md`. |
| `src/terminal` | The terminal widget: draws Recordings as rows and command blocks. See `src/terminal/README.md`. |
| `src/generated` | Kit Tokens (`tokens.css`, `tokens.json`) and icons (`icons.ts`), generated from otty and committed. |
| `src/assets` | Subset fonts (OFL) and icons that otty does not have yet. |

## Develop

```sh
npm install
npm test          # node --test
npm run check     # tsc, the package and the gallery
```

The gallery (`gallery/`, never shipped) shows every kit component and
terminal state in OTTY Dark and OTTY Light, captioned with its Rust original.
Every push to `main` publishes it to
[otty-shell.github.io/otty-lite](https://otty-shell.github.io/otty-lite/)
(`.github/workflows/gallery.yml`, after the checks and tests pass).

```sh
npm run gallery         # Vite dev server
npm run gallery:build   # static files in gallery/dist
```

Every component exported from `src/kit/index.ts` or `src/terminal/index.ts`
gets an item there (`tests/gallery.test.mjs` checks it). See
`gallery/README.md`; if the dev server logs `EMFILE` (no inotify instances
left), run it with `GALLERY_POLLING=1`.

The plain ESM modules (`*.mjs`, typed with JSDoc so `node --test` loads them
without a build) carry their declarations next to them (`*.d.mts`):
TypeScript reads no types from JavaScript inside a consumer's node_modules.
After changing one, run `npm run types` (`tests/types.test.mjs` checks they
are current).

To see a change in a consumer before tagging it, point the consumer at the
checkout: `npm install ../otty-lite` there (a `file:` dependency, a symlink).

When otty's kit changes, generate the tokens and icons again from an otty
checkout and commit the result:

```sh
OTTY_SOURCE_DIR=/abs/path/to/otty npm run generate
```

`npm run fonts` converts otty's fonts to the subset WOFF2 files of
`src/assets/fonts`, only when those fonts change.

## Versions

Releases are git tags (`v0.1.0`). Consumers pin a tag, so a change that
breaks their imports or props takes a new minor version while below 1.0.
