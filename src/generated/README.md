# Generated

Files generated from the otty checkout (Kit Tokens: `tokens.css` and `tokens.json`; icons: `icons.ts`). They are committed, so a project that installs OTTY Lite needs no otty checkout. Do not edit them by hand.

## Kit Tokens

`npm run generate` reads the otty
checkout at `OTTY_SOURCE_DIR` and writes `tokens.json` and `tokens.css`
(`scripts/kit-tokens.mjs`). CSS variables keep the kit's names in
kebab case; `tokens.json` uses the same names without `--`.

| Source | CSS variables |
| --- | --- |
| `UiPalette` colors (`palette.rs`) | `--surface-canvas`, `--text-strong`, `--accent`, `--scrim` (alpha as `rgba()`) |
| `UiPalette` shadows | `--shadow-popover`, `--shadow-sticky` (full `box-shadow` values) |
| Terminal colors (`crates/app/theme/src/theme.rs`) | `--ansi-<field>`: `--ansi-red`, `--ansi-bright-red`, `--ansi-dim-red`, `--ansi-foreground`, `--ansi-overlay` (29) |
| Terminal widget colors taken from the kit | `--block-hovered-background`, `--block-line`, `--scroll-mark`, ... as `var(--<kit token>)` |
| `SPACE_*` (`spacing.rs`) | `--space-1` ... `--space-7` |
| `RADIUS_*` (`radius.rs`) | `--radius-xs` ... `--radius-lg` |
| Sizes (`size.rs`) | `--row`, `--control-sm`, `--titlebar`, ...; `LINE` is `--line-width` (`--line` is the color) |
| `TextStyle` constants (`typography.rs`) | `--type-<name>-size`, `--type-<name>-line-height`, `--type-<name>-weight` (`--type-body-strong-size`) |
| Font families (`fonts.rs`) | `--font-ui`, `--font-mono`, with fallback stacks |

OTTY Dark is on `:root` with `color-scheme: dark`. OTTY Light is on
`:root[data-theme="light"]`, and on `:root:not([data-theme="dark"])` when the
system prefers light. Lengths are in `px`.

An element below the root takes either theme with `data-theme`:
`[data-theme="dark"]:not(:root)` and `[data-theme="light"]:not(:root)` declare
that theme's colors, shadows, terminal colors and `color-scheme`, and declare
every alias (`--block-line: var(--line)`, ...) again, because a `var()` is
resolved where it is declared and the aliases on `:root` keep the root theme.
Lengths and fonts stay on `:root`. So `<div data-theme="light">` inside a
dark page shows OTTY Light, terminal widget included.

## Producing these files

```sh
OTTY_SOURCE_DIR=/abs/path/to/otty npm run generate
```

`tokens.json` records the otty commit they were generated from (`source`).
The tests run `scripts/generate.mjs` on the fixture checkout of
`tests/fixtures/otty-source` and write into a temporary folder
(`OTTY_LITE_GENERATED_DIR`), never over these files.
