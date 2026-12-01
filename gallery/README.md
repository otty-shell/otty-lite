# Lite gallery

A page for developing OTTY Lite: every kit component and terminal state in
OTTY Dark and OTTY Light, each item captioned with its Rust original, to
compare with `cargo run -p otty-ui-kit --example gallery` in the otty
checkout. It is a small Vite + React app outside `src`, so the package never
ships it. Every push to `main` publishes it to
https://otty-shell.github.io/otty-lite/ (`.github/workflows/gallery.yml`).

```sh
npm run gallery         # dev server
npm run gallery:build   # static files in gallery/dist (gitignored)
```

On a machine out of inotify instances the dev server logs
`file watcher error: EMFILE`; `GALLERY_POLLING=1 npm run gallery` watches by
polling instead.

## Sections

The page is made of sections, one module each in `sections/*.tsx`. Adding a
file there adds a section; nothing else needs editing. `sections.ts` finds
them with `import.meta.glob("./sections/*.tsx", { eager: true })` and sorts
them by `meta.order` (then by file name).

```tsx
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Kit: components",          // heading and table of contents entry
  order: 100,                              // place on the page: kit 100–199, terminal 200–299
  components: ["SessionRow", "TreeRow"],   // exported Lite names it shows
  rust: ["crates/ui/kit/src/components/session_row.rs"], // Rust files, in the otty checkout
  wide: false,                             // optional: true puts Light under Dark
} satisfies SectionMeta;

export default function Section() {
  // ONE theme's content; no theme of its own.
}
```

- The page renders the default export twice, inside
  `<div data-theme="dark">` and `<div data-theme="light">` (the element
  scopes of the Kit Tokens, see `src/generated/README.md`). A section draws
  with the CSS variables only and never sets `data-theme`.
- The anchor of a section is its file name: `sections/kit.tsx` is `#kit`.
- `meta.components` must be a literal array of string literals:
  `tests/gallery.test.mjs` reads it from the source and checks that every
  value exported by `src/kit/index.ts` and `src/terminal/index.ts` is named
  by a section (or listed there as not a component).
- Sample data is made up and kept small, next to the section that shows it;
  the terminal sections use the Recordings of `recordings.ts`.

## Items

`Item.tsx` draws one item: a title naming the component and its states, the
stage, and under it the Rust item and file (`rust.ts` holds them, one entry
per Rust original). `Items` stacks items; `Line` puts components side by side
on one stage. `surface` picks the stage background (`panel`, `canvas`,
`chrome`, `terminal`); `plain` drops the padding for content that is a frame
of its own size, such as a window or a terminal pane. Keep tooltips and open
lists inside the stage (give them room with padding).

```tsx
<Item title="SessionRow: selected, hovered" rust={[rust.SessionRow]}>
  <SessionRow title="zsh" folder="~" selected />
</Item>
```

## Other files

- `gallery.css`: layout of items and of the sample window; `page.css`: the
  page around the sections.
- `TerminalWindow.tsx`: `OttyWindow` in Terminal mode with empty panes.
- `samples.ts`: values several sections share, such as the version.
