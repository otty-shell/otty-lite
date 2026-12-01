import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  buildKitTokens,
  expectedPaletteFields,
  expectedSize,
  expectedTerminalFields,
  kitTokenSources,
  parseFonts,
  parseLengthConstants,
  parsePalette,
  parseTerminalTheme,
  parseTypography,
  renderTokensCss,
} from "../scripts/kit-tokens.mjs";
import { ottySourceFixture } from "./helpers/otty-source.mjs";

const repositoryRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const temporaryRoots = [];
// generate.mjs writes here, not over the committed src/generated.
const generatedDirectory = mkdtempSync(join(tmpdir(), "otty-lite-generated-"));
temporaryRoots.push(generatedDirectory);

function fixture(relativePath) {
  return readFileSync(join(ottySourceFixture, relativePath), "utf8");
}

function replaceOnce(text, search, replacement) {
  assert.equal(text.split(search).length, 2, `fixture must contain ${search} exactly once`);
  return text.replace(search, replacement);
}

function runPrepareLite(ottySource) {
  const environment = { ...process.env, OTTY_LITE_GENERATED_DIR: generatedDirectory };
  if (ottySource === undefined) delete environment.OTTY_SOURCE_DIR;
  else environment.OTTY_SOURCE_DIR = ottySource;

  return spawnSync(process.execPath, [join(repositoryRoot, "scripts", "generate.mjs")], {
    cwd: repositoryRoot,
    encoding: "utf8",
    env: environment,
  });
}

function copyFixture() {
  const root = mkdtempSync(join(tmpdir(), "otty-lite-source-"));
  temporaryRoots.push(root);
  cpSync(ottySourceFixture, root, { recursive: true });
  return root;
}

function cssBlock(css, selector) {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `tokens.css has a ${selector} block`);
  const end = css.indexOf("}", start);
  return Object.fromEntries(
    css
      .slice(start + selector.length + 2, end)
      .split(";")
      .map((declaration) => declaration.trim())
      .filter(Boolean)
      .map((declaration) => {
        const colon = declaration.indexOf(":");
        return [declaration.slice(0, colon).trim(), declaration.slice(colon + 1).trim()];
      }),
  );
}

test.after(() => {
  for (const root of temporaryRoots) rmSync(root, { recursive: true, force: true });
});

test("palette.rs gives every color and shadow of OTTY Dark and OTTY Light", () => {
  const { colors, shadows, notices } = parsePalette(fixture(kitTokenSources.palette));

  assert.deepEqual(notices, []);
  for (const theme of ["dark", "light"]) {
    assert.equal(
      Object.keys(colors[theme]).length + Object.keys(shadows[theme]).length,
      expectedPaletteFields.length,
    );
  }
  assert.equal(colors.dark["surface-canvas"], "#161822");
  assert.equal(colors.light["surface-canvas"], "#fafbfc");
  assert.equal(colors.dark["text-strong"], "#eceff4");
  assert.equal(colors.dark.scrim, "rgba(0, 0, 0, 0.5)");
  assert.equal(colors.light.scrim, "rgba(17, 20, 28, 0.16)");
  assert.equal(shadows.dark["shadow-popover"], "0px 14px 34px rgba(0, 0, 0, 0.5)");
  assert.equal(shadows.light["shadow-sticky"], "0px 4px 10px rgba(17, 20, 28, 0.08)");
  assert.equal("shadow-popover" in colors.dark, false);
});

test("palette.rs fails with the file and the field when an expected field is missing", () => {
  const renamed = replaceOnce(
    fixture(kitTokenSources.palette),
    "surface_canvas: color!(0x161822),",
    "surface_main: color!(0x161822),",
  );

  assert.throws(
    () => parsePalette(renamed),
    (error) =>
      error.message.includes("crates/ui/kit/src/palette.rs") &&
      error.message.includes("surface_canvas") &&
      error.message.includes("otty_dark"),
  );
});

test("palette.rs includes a new field without failing", () => {
  let text = fixture(kitTokenSources.palette);
  text = replaceOnce(text, "surface_chrome: color!(0x0f1115),", "surface_chrome: color!(0x0f1115),\n surface_glass: color!(0x0f1115, 0.75),");
  text = replaceOnce(text, "surface_chrome: color!(0xe9ebf0),", "surface_chrome: color!(0xe9ebf0),\n surface_glass: color!(0xffffff, 0.75),");

  const { colors, notices } = parsePalette(text);

  assert.equal(colors.dark["surface-glass"], "rgba(15, 17, 21, 0.75)");
  assert.equal(colors.light["surface-glass"], "rgba(255, 255, 255, 0.75)");
  assert.equal(notices.length, 1);
  assert.match(notices[0], /surface_glass/);
});

test("palette.rs reads an alpha constant and a color raised toward another", () => {
  let text = fixture(kitTokenSources.palette);
  text = `const SOFT_LINE_ALPHA: f32 = 0.24;\nconst CARD_RAISE: f32 = 0.4;\n${text}`;
  text = replaceOnce(
    text,
    "surface_chrome: color!(0x0f1115),",
    "surface_chrome: color!(0x0f1115),\n surface_card: raised(color!(0x161822), color!(0x232530)),\n line_soft: color!(0x939ba8, SOFT_LINE_ALPHA),",
  );

  const { colors } = parsePalette(text);

  assert.equal(colors.dark["surface-card"], "#1b1d28");
  assert.equal(colors.dark["line-soft"], "rgba(147, 155, 168, 0.24)");
});

test("spacing.rs, radius.rs and size.rs give lengths, with expressions evaluated", () => {
  const spacing = parseLengthConstants(fixture(kitTokenSources.spacing), {
    file: kitTokenSources.spacing,
    module: "spacing",
    expected: ["SPACE_1", "SPACE_4", "SPACE_7"],
  });
  assert.deepEqual(spacing.values, {
    SPACE_1: 4,
    SPACE_2: 6,
    SPACE_3: 8,
    SPACE_4: 12,
    SPACE_5: 16,
    SPACE_6: 24,
    SPACE_7: 36,
  });
  assert.equal(spacing.notices.length, 4, "constants not on the expected list are new");

  const radius = parseLengthConstants(fixture(kitTokenSources.radius), {
    file: kitTokenSources.radius,
    module: "radius",
    expected: ["RADIUS_XS", "RADIUS_SM", "RADIUS_MD", "RADIUS_LG"],
  });
  assert.deepEqual(radius.values, { RADIUS_XS: 4, RADIUS_SM: 6, RADIUS_MD: 8, RADIUS_LG: 10 });

  const size = parseLengthConstants(fixture(kitTokenSources.size), {
    file: kitTokenSources.size,
    module: "size",
    expected: expectedSize,
    scope: { spacing: spacing.values },
  });
  assert.deepEqual(size.notices, []);
  assert.equal(Object.keys(size.values).length, expectedSize.length);
  assert.equal(size.values.ROW, 30);
  assert.equal(size.values.SESSION_INDENT, 8 + 7 + 8);
  assert.equal(size.values.SCREEN_MIN, 520 + 2 * 36);
  assert.equal(size.values.KEY_VALUE_STACK_BELOW, 96 + 8 + 160);
});

test("a length file fails with the file and the constant when an expected one is missing", () => {
  const renamed = replaceOnce(
    fixture(kitTokenSources.spacing),
    "pub const SPACE_4: f32 = 12.0;",
    "pub const SPACE_FOUR: f32 = 12.0;",
  );

  assert.throws(
    () =>
      parseLengthConstants(renamed, {
        file: kitTokenSources.spacing,
        module: "spacing",
        expected: ["SPACE_4"],
      }),
    /crates\/ui\/kit\/src\/spacing\.rs.*SPACE_4/,
  );

  const size = fixture(kitTokenSources.size);
  assert.throws(
    () =>
      parseLengthConstants(size, {
        file: kitTokenSources.size,
        module: "size",
        expected: expectedSize,
        scope: {},
      }),
    /size\.rs: SESSION_INDENT refers to crate::spacing::SPACE_3/,
  );
});

test("typography.rs gives size, line height and numeric weight of each text style", () => {
  const { values, notices } = parseTypography(fixture(kitTokenSources.typography));

  assert.deepEqual(notices, []);
  assert.deepEqual(Object.keys(values), [
    "TITLE",
    "HEADING",
    "BODY",
    "BODY_STRONG",
    "SMALL",
    "CAPTION",
    "TERM",
    "TERM_SMALL",
    "KBD",
  ]);
  assert.deepEqual(values.TITLE, { size: 20, lineHeight: 28, weight: 600 });
  assert.deepEqual(values.CAPTION, { size: 11.5, lineHeight: 16, weight: 400 });
  assert.deepEqual(values.KBD, { size: 10.5, lineHeight: 14, weight: 500 });
});

test("typography.rs fails when a text style or one of its fields is missing", () => {
  const text = fixture(kitTokenSources.typography);

  assert.throws(
    () => parseTypography(replaceOnce(text, "pub const KBD:", "pub const SHORTCUT:")),
    /typography\.rs.*KBD/,
  );
  assert.throws(
    () =>
      parseTypography(
        replaceOnce(text, "size: 20.0,\n    line_height: 28.0,", "size: 20.0,\n    leading: 28.0,"),
      ),
    /typography\.rs.*line_height in TextStyle TITLE/,
  );
});

test("fonts.rs gives the family names of the interface and terminal fonts", () => {
  const text = fixture(kitTokenSources.fonts);

  assert.deepEqual(parseFonts(text), { ui: "Noto Sans", mono: "JetBrainsMono Nerd Font Mono" });
  assert.throws(
    () => parseFonts(replaceOnce(text, "const MONO_FAMILY:", "const TERMINAL_FAMILY:")),
    /fonts\.rs.*MONO_FAMILY/,
  );
});

test("the app theme gives the 29 terminal colors per theme and the block colors it takes from the kit", () => {
  const { dark, light, aliases, notices } = parseTerminalTheme(fixture(kitTokenSources.terminal));

  assert.deepEqual(notices, []);
  assert.equal(Object.keys(dark).length, 29);
  assert.equal(Object.keys(light).length, 29);
  assert.equal(expectedTerminalFields.length, 29);
  assert.ok(Object.keys(dark).every((name) => name.startsWith("ansi-")));
  assert.equal(dark["ansi-red"], "#e06c75", "hex is lowercased");
  assert.equal(dark["ansi-bright-foreground"], "#eceff4");
  assert.equal(light["ansi-background"], "#fafbfc");
  assert.equal(light["ansi-dim-white"], "#9ca1ab");
  assert.deepEqual(aliases, {
    "block-hovered-background": "surface-header",
    "block-selected-background": "surface-selected",
    "block-failed-background": "surface-error",
    "block-failed-stripe": "status-error",
    "block-line": "line",
    "scroll-mark": "text-faint",
    "scroll-mark-active": "text-muted",
  });
});

test("the app theme fails with the file and the field when a terminal color is missing", () => {
  const text = fixture(kitTokenSources.terminal);

  assert.throws(
    () =>
      parseTerminalTheme(
        replaceOnce(text, 'dim_white: String::from("#9ca1ab"),', 'dim_grey: String::from("#9ca1ab"),'),
      ),
    (error) =>
      error.message.includes("crates/app/theme/src/theme.rs") &&
      error.message.includes("dim_white") &&
      error.message.includes("otty_light"),
  );
  assert.throws(
    () =>
      parseTerminalTheme(
        replaceOnce(text, "block_line: hex(ui.line()),", "block_rule: hex(ui.line()),"),
      ),
    /theme\.rs.*block_line/,
  );
});

test("tokens.css puts OTTY Dark on :root and OTTY Light under data-theme and prefers-color-scheme", () => {
  const { tokens, notices } = buildKitTokens(fixture);
  const css = renderTokensCss(tokens);

  assert.deepEqual(notices, []);
  const root = cssBlock(css, ":root");
  assert.equal(root["color-scheme"], "dark");
  assert.equal(root["--surface-canvas"], "#161822");
  assert.equal(root["--text-strong"], "#eceff4");
  assert.equal(root["--accent"], "#4fa6ed");
  assert.equal(root["--ansi-red"], "#e06c75");
  assert.equal(root["--shadow-popover"], "0px 14px 34px rgba(0, 0, 0, 0.5)");
  assert.equal(root["--block-line"], "var(--line)");
  assert.equal(root["--space-4"], "12px");
  assert.equal(root["--radius-sm"], "6px");
  assert.equal(root["--row"], "30px");
  assert.equal(root["--line"], "#232530", "the line color keeps its name");
  assert.equal(root["--line-width"], "1px", "the LINE size is renamed so it does not collide");
  assert.equal(root["--type-title-size"], "20px");
  assert.equal(root["--type-title-line-height"], "28px");
  assert.equal(root["--type-title-weight"], "600");
  assert.equal(root["--type-body-strong-weight"], "500");
  assert.match(root["--font-ui"], /^"Noto Sans", .*sans-serif$/);
  assert.match(root["--font-mono"], /^"JetBrainsMono Nerd Font Mono", .*monospace$/);

  const light = cssBlock(css, ':root[data-theme="light"]');
  assert.equal(light["color-scheme"], "light");
  assert.equal(light["--surface-canvas"], "#fafbfc");
  assert.equal(light["--ansi-background"], "#fafbfc");
  assert.equal(light["--scrim"], "rgba(17, 20, 28, 0.16)");
  assert.equal("--space-4" in light, false, "lengths are the same in both themes");

  const themedNames = [
    "color-scheme",
    ...[tokens.colors.light, tokens.shadows.light, tokens.terminal.light].flatMap((group) =>
      Object.keys(group).map((name) => `--${name}`),
    ),
  ];
  assert.deepEqual(Object.keys(light).sort(), themedNames.sort());
  for (const name of themedNames) assert.ok(name in root, `${name} is also defined for OTTY Dark`);

  const media = css.slice(css.indexOf("@media (prefers-color-scheme: light) {"));
  assert.ok(media.length < css.length, "tokens.css has a prefers-color-scheme: light block");
  assert.deepEqual(cssBlock(media, ":root:not([data-theme-ready])"), light);
});

test("tokens.css gives elements below the root either theme by data-theme, aliases included", () => {
  const { tokens } = buildKitTokens(fixture);
  const css = renderTokensCss(tokens);
  const root = cssBlock(css, ":root");
  const rootLight = cssBlock(css, ':root[data-theme="light"]');
  const dark = cssBlock(css, '[data-theme="dark"]:not(:root)');
  const light = cssBlock(css, '[data-theme="light"]:not(:root)');

  const aliasNames = Object.keys(tokens.terminal.aliases).map((name) => `--${name}`);
  assert.ok(aliasNames.includes("--block-line"));
  for (const scope of [dark, light]) {
    for (const name of aliasNames) {
      assert.equal(scope[name], root[name], `${name} is declared again in the element scope`);
    }
  }
  assert.equal(light["--block-line"], "var(--line)");
  assert.equal("--space-4" in light, false, "lengths stay on :root");

  const withoutAliases = (scope) =>
    Object.fromEntries(Object.entries(scope).filter(([name]) => !aliasNames.includes(name)));
  assert.deepEqual(withoutAliases(light), rootLight, "the light element scope has the :root light values");
  assert.equal(light["--surface-canvas"], "#fafbfc");
  assert.equal(dark["color-scheme"], "dark");
  assert.equal(dark["--surface-canvas"], "#161822");
  for (const [name, value] of Object.entries(withoutAliases(dark))) {
    assert.equal(value, root[name], `${name} has the :root dark value`);
  }
  assert.deepEqual(Object.keys(withoutAliases(dark)).sort(), Object.keys(rootLight).sort());
});

test("generate requires OTTY_SOURCE_DIR to be an absolute path to a directory", () => {
  const missing = runPrepareLite(undefined);
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /OTTY_SOURCE_DIR is required/);

  const relative = runPrepareLite("../otty");
  assert.notEqual(relative.status, 0);
  assert.match(relative.stderr, /OTTY_SOURCE_DIR must be an absolute path/);

  const notDirectory = runPrepareLite(join(ottySourceFixture, kitTokenSources.spacing));
  assert.notEqual(notDirectory.status, 0);
  assert.match(notDirectory.stderr, /OTTY_SOURCE_DIR does not point to a directory/);
});

test("generate fails naming a source file that is missing from the checkout", () => {
  const source = copyFixture();
  rmSync(join(source, kitTokenSources.size));

  const preparation = runPrepareLite(source);
  assert.notEqual(preparation.status, 0);
  assert.match(preparation.stderr, /crates\/ui\/kit\/src\/size\.rs is missing from the otty checkout/);
});

test("generate writes tokens.json and tokens.css from the checkout", () => {
  const preparation = runPrepareLite(ottySourceFixture);
  assert.equal(preparation.status, 0, preparation.stderr);

  const tokens = JSON.parse(readFileSync(join(generatedDirectory, "tokens.json"), "utf8"));
  assert.equal(tokens.colors.dark["surface-canvas"], "#161822");
  assert.equal(tokens.colors.light["surface-canvas"], "#fafbfc");
  assert.equal(tokens.spacing["space-4"], 12);
  assert.equal(tokens.size.row, 30);
  assert.deepEqual(tokens.typography.title, { size: 20, lineHeight: 28, weight: 600 });
  assert.deepEqual(tokens.fonts, { ui: "Noto Sans", mono: "JetBrainsMono Nerd Font Mono" });
  assert.equal(tokens.source, undefined, "the fixture is not a git checkout");

  const css = readFileSync(join(generatedDirectory, "tokens.css"), "utf8");
  assert.equal(css, renderTokensCss(tokens));
});
