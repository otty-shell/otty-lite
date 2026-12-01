// Kit Tokens: colors, spacing, radii, sizes and text styles read from the Rust
// sources of `otty-ui-kit` (and the terminal colors of the built-in themes),
// written as tokens.json and tokens.css for OTTY Lite and the site.
//
// The parse* functions are pure: they take the text of one source file and
// return plain data, so tests can feed fixture text. Every source has an
// explicit list of the token names it must define; a missing name fails with
// the file and the name, so a rename in the kit is noticed. Names that are
// not on the list are new tokens and are included as they are.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readOttySourceCommit, readOttySourceFile } from "./otty-source.mjs";

export const kitTokenSources = {
  palette: "crates/ui/kit/src/palette.rs",
  spacing: "crates/ui/kit/src/spacing.rs",
  radius: "crates/ui/kit/src/radius.rs",
  size: "crates/ui/kit/src/size.rs",
  typography: "crates/ui/kit/src/typography.rs",
  fonts: "crates/ui/kit/src/fonts.rs",
  terminal: "crates/app/theme/src/theme.rs",
};

export const kitTokenOutputs = ["tokens.json", "tokens.css"];

/** Fields of `UiPalette`, set by `otty_dark()` and `otty_light()`. */
export const expectedPaletteFields = [
  "surface_chrome",
  "surface_panel",
  "surface_canvas",
  "surface_header",
  "surface_raised",
  "surface_overlay",
  "surface_hover",
  "scrollbar_idle",
  "surface_chip",
  "surface_selected",
  "surface_error",
  "surface_danger",
  "surface_danger_hover",
  "line",
  "text_strong",
  "text_body",
  "text_muted",
  "text_faint",
  "text_danger",
  "accent",
  "accent_hover",
  "on_accent",
  "focus",
  "status_ok",
  "status_warn",
  "status_error",
  "target_local",
  "target_ssh",
  "target_staging",
  "target_prod",
  "diff_add",
  "diff_del",
  "scrim",
  "shadow_popover",
  "shadow_sticky",
];

export const expectedSpacing = [
  "SPACE_1",
  "SPACE_2",
  "SPACE_3",
  "SPACE_4",
  "SPACE_5",
  "SPACE_6",
  "SPACE_7",
];

export const expectedRadius = ["RADIUS_XS", "RADIUS_SM", "RADIUS_MD", "RADIUS_LG"];

export const expectedSize = [
  "CONTROL_SM",
  "CONTROL_MD",
  "CONTROL_LG",
  "ROW",
  "TABLE_HEADER",
  "TABLE_ROW",
  "TAB",
  "TITLEBAR",
  "STATUSBAR",
  "DOT",
  "GROUP",
  "SESSION_INDENT",
  "SPLIT_CHEVRON",
  "STATUS_GAP",
  "STATUS_BUTTON",
  "RAIL",
  "RAIL_BUTTON",
  "PANEL",
  "TREE_INDENT",
  "LOGO",
  "FORM",
  "SCREEN_MIN",
  "LINE",
  "SPLIT_GRAB",
  "DIALOG",
  "DIALOG_WIDE",
  "PANE_HEADER",
  "TITLE_SEARCH_WIDTH",
  "TITLE_SEARCH_HEIGHT",
  "ACTION_TILE",
  "FLOATING_NOTE",
  "EMPTY_CARD",
  "EMPTY_LOGO_WIDTH",
  "EMPTY_LOGO_HEIGHT",
  "PALETTE",
  "PALETTE_INPUT",
  "PALETTE_ITEM",
  "MODE_TAB_WIDTH",
  "MODE_TAB_HEIGHT",
  "MODE_ICON_TILE",
  "MODE_MENU",
  "KEY_VALUE_KEY",
  "KEY_VALUE_STACK_BELOW",
  "INSPECTOR_TAB",
];

/**
 * Size constants whose plain kebab name would collide with another token:
 * `LINE` (the 1px rule width) would collide with the `line` color.
 */
export const sizeRenames = { LINE: "line-width" };

export const expectedTypography = [
  "TITLE",
  "HEADING",
  "BODY",
  "BODY_STRONG",
  "SMALL",
  "CAPTION",
  "TERM",
  "TERM_SMALL",
  "KBD",
];

export const expectedTextStyleFields = ["size", "line_height", "weight"];

export const expectedFonts = { UI_FAMILY: "ui", MONO_FAMILY: "mono" };

/** Fields of the app's terminal `ColorPalette`: the 29 `ansi-*` colors. */
export const expectedTerminalFields = [
  "foreground",
  "background",
  "black",
  "red",
  "green",
  "yellow",
  "blue",
  "magenta",
  "cyan",
  "white",
  "bright_black",
  "bright_red",
  "bright_green",
  "bright_yellow",
  "bright_blue",
  "bright_magenta",
  "bright_cyan",
  "bright_white",
  "bright_foreground",
  "dim_black",
  "dim_red",
  "dim_green",
  "dim_yellow",
  "dim_blue",
  "dim_magenta",
  "dim_cyan",
  "dim_white",
  "dim_foreground",
  "overlay",
];

/** Terminal widget colors that the app hands over from `UiPalette` tokens. */
export const expectedTerminalAliases = [
  "block_hovered_background",
  "block_selected_background",
  "block_failed_background",
  "block_failed_stripe",
  "block_line",
  "scroll_mark",
  "scroll_mark_active",
];

const fontWeights = {
  Thin: 100,
  ExtraLight: 200,
  Light: 300,
  Normal: 400,
  Medium: 500,
  Semibold: 600,
  Bold: 700,
  ExtraBold: 800,
  Black: 900,
};

const fontFallbacks = {
  ui: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
};

// ---------------------------------------------------------------------------
// Parsers

/**
 * Colors and shadows of `UiPalette::otty_dark()` and `UiPalette::otty_light()`.
 *
 * @returns {{ colors: { dark: Record<string,string>, light: Record<string,string> },
 *   shadows: { dark: Record<string,string>, light: Record<string,string> }, notices: string[] }}
 */
export function parsePalette(text, file = kitTokenSources.palette) {
  const source = prepareRust(text);
  const colors = {};
  const shadows = {};
  const notices = [];
  const constants = readNumberConstants(source);

  for (const theme of ["dark", "light"]) {
    const fnName = `otty_${theme}`;
    const entries = readConstructor(source, fnName, file, `UiPalette::${fnName}()`);
    requireFields(entries, expectedPaletteFields, file, `UiPalette::${fnName}()`);
    colors[theme] = {};
    shadows[theme] = {};

    for (const [field, expression] of entries) {
      const expected = expectedPaletteFields.includes(field);
      const where = `${file}: field ${field} of UiPalette::${fnName}()`;

      try {
        const value = readPaletteValue(expression, where, constants);
        const group = value.kind === "shadow" ? shadows : colors;
        group[theme][kebab(field)] = value.css;
      } catch (error) {
        if (expected) throw error;
        notices.push(`${error.message}; the new field is left out.`);
        continue;
      }

      if (!expected && theme === "dark") {
        notices.push(`${file}: new palette field ${field} included as --${kebab(field)}.`);
      }
    }
  }

  return { colors, shadows, notices };
}

/**
 * Numeric `pub const` items of a token file (spacing.rs, radius.rs, size.rs),
 * in logical pixels. Expressions such as `SPACE_3 + DOT + SPACE_3` or
 * `crate::spacing::SPACE_7` are evaluated; `scope` holds other modules'
 * constants by module name.
 *
 * @returns {{ values: Record<string, number>, notices: string[] }}
 */
export function parseLengthConstants(
  text,
  { file, expected, scope = {}, module } = {},
) {
  const source = prepareRust(text);
  const declarations = new Map();
  const notices = [];
  const pattern = /\b(pub(?:\([^)]*\))?\s+)?const\s+([A-Z][A-Z0-9_]*)\s*:\s*([^=;]+?)\s*=\s*([^;]+);/g;

  for (const match of source.matchAll(pattern)) {
    declarations.set(match[2], {
      isPublic: Boolean(match[1]) && !/\(/.test(match[1]),
      type: match[3].trim(),
      expression: match[4].trim(),
    });
  }

  const resolved = new Map();
  const evaluate = (name, chain) => {
    if (resolved.has(name)) return resolved.get(name);
    const declaration = declarations.get(name);
    if (!declaration) {
      throw new Error(`${file}: ${chain.at(-1)} refers to ${name}, which is not defined there.`);
    }
    if (chain.includes(name)) {
      throw new Error(`${file}: ${name} is defined in terms of itself.`);
    }
    if (!/^f(32|64)$/.test(declaration.type)) {
      throw new Error(
        `${file}: ${name} is a ${declaration.type}, but Kit Tokens read only f32 lengths.`,
      );
    }
    const value = evaluateExpression(declaration.expression, {
      where: `${file}: ${name}`,
      lookup: (path) => {
        const segments = path.split("::");
        const constant = segments.at(-1);
        const owner = segments.length > 1 ? segments.at(-2) : module;

        if (segments.length === 1 || owner === module) {
          return evaluate(constant, [...chain, name]);
        }
        const value = scope[owner]?.[constant];
        if (typeof value !== "number") {
          throw new Error(`${file}: ${name} refers to ${path}, which Kit Tokens could not read.`);
        }
        return value;
      },
    });
    resolved.set(name, value);
    return value;
  };

  const values = {};

  for (const name of expected) {
    if (!declarations.get(name)?.isPublic) {
      throw missingField(file, `pub const ${name}`);
    }
  }

  for (const [name, declaration] of declarations) {
    if (!declaration.isPublic) continue;
    const isExpected = expected.includes(name);

    try {
      values[name] = evaluate(name, []);
    } catch (error) {
      if (isExpected) throw error;
      notices.push(`${error.message} The new constant is left out.`);
      continue;
    }

    if (!isExpected) notices.push(`${file}: new constant ${name} included.`);
  }

  return { values, notices };
}

/**
 * The `TextStyle` constants of typography.rs.
 *
 * @returns {{ values: Record<string, {size: number, lineHeight: number, weight: number}>, notices: string[] }}
 */
export function parseTypography(text, file = kitTokenSources.typography) {
  const source = prepareRust(text);
  const values = {};
  const notices = [];
  const pattern = /\bpub\s+const\s+([A-Z][A-Z0-9_]*)\s*:\s*TextStyle\s*=\s*TextStyle\s*\{/g;

  for (const match of source.matchAll(pattern)) {
    const name = match[1];
    const open = match.index + match[0].length - 1;
    const close = findClosing(source, open, `${file}: ${name}`);
    const entries = readStructEntries(source.slice(open + 1, close));
    const where = `TextStyle ${name}`;
    const isExpected = expectedTypography.includes(name);

    try {
      requireFields(entries, expectedTextStyleFields, file, where);
      const size = readNumber(entries.get("size"), `${file}: size of ${name}`);
      const lineHeight = readNumber(entries.get("line_height"), `${file}: line_height of ${name}`);
      const weightName = entries.get("weight").match(/^(?:[\w:]*::)?Weight::(\w+)$/)?.[1];

      if (!(weightName in fontWeights)) {
        throw new Error(`${file}: weight of ${name} is ${entries.get("weight")}, not a known Weight.`);
      }
      values[name] = { size, lineHeight, weight: fontWeights[weightName] };
    } catch (error) {
      if (isExpected) throw error;
      notices.push(`${error.message} The new text style is left out.`);
      continue;
    }

    if (!isExpected) notices.push(`${file}: new text style ${name} included.`);
  }

  for (const name of expectedTypography) {
    if (!(name in values)) throw missingField(file, `pub const ${name}: TextStyle`);
  }

  return { values, notices };
}

/**
 * The family names of the interface and terminal fonts in fonts.rs.
 *
 * @returns {{ ui: string, mono: string }}
 */
export function parseFonts(text, file = kitTokenSources.fonts) {
  const source = prepareRust(text);
  const fonts = {};

  for (const [constant, key] of Object.entries(expectedFonts)) {
    const match = source.match(
      new RegExp(`\\bconst\\s+${constant}\\s*:\\s*&(?:'static\\s+)?str\\s*=\\s*"([^"\\\\]+)"\\s*;`),
    );
    if (!match) throw missingField(file, `const ${constant}: &str`);
    fonts[key] = match[1];
  }

  return fonts;
}

/**
 * Terminal colors of `ColorPalette::otty_dark()` and `otty_light()` in the
 * app theme, and the terminal widget colors it takes from `UiPalette`.
 *
 * @returns {{ dark: Record<string,string>, light: Record<string,string>,
 *   aliases: Record<string,string>, notices: string[] }}
 */
export function parseTerminalTheme(text, file = kitTokenSources.terminal) {
  const source = prepareRust(text);
  const result = { dark: {}, light: {}, aliases: {}, notices: [] };

  for (const theme of ["dark", "light"]) {
    const fnName = `otty_${theme}`;
    const where = `ColorPalette::${fnName}()`;
    const entries = readConstructor(source, fnName, file, where);
    requireFields(entries, expectedTerminalFields, file, where);

    for (const [field, expression] of entries) {
      const isExpected = expectedTerminalFields.includes(field);
      const hex = expression.match(/^(?:String::from\(\s*)?"(#[0-9a-fA-F]{3,8})"/)?.[1];

      if (!hex) {
        const message = `${file}: field ${field} of ${where} is ${expression}, not a "#rrggbb" string.`;
        if (isExpected) throw new Error(message);
        result.notices.push(`${message} The new field is left out.`);
        continue;
      }

      result[theme][`ansi-${kebab(field)}`] = cssHexColor(hex, `${file}: ${field} of ${where}`);
      if (!isExpected && theme === "dark") {
        result.notices.push(`${file}: new terminal color ${field} included as --ansi-${kebab(field)}.`);
      }
    }
  }

  const header = source.match(
    /\bfn\s+terminal_palette\s*\([^)]*UiPalette[^)]*\)\s*->\s*\w+\s*\{/,
  );
  if (!header) {
    throw missingField(file, "fn terminal_palette(p: ColorPalette, ui: &UiPalette)");
  }
  const bodyOpen = header.index + header[0].length - 1;
  const bodyClose = findClosing(source, bodyOpen, `${file}: fn terminal_palette`);
  const body = source.slice(bodyOpen + 1, bodyClose);
  const literal = body.match(/\b\w*ColorPalette\s*\{/);
  if (!literal) {
    throw missingField(file, "the terminal palette built in fn terminal_palette");
  }
  const literalOpen = literal.index + literal[0].length - 1;
  const entries = readStructEntries(
    body.slice(literalOpen + 1, findClosing(body, literalOpen, `${file}: fn terminal_palette`)),
  );
  const aliasEntries = new Map();

  for (const [field, expression] of entries) {
    const token = expression.match(/^\w+\(\s*ui\s*\.\s*(\w+)\s*\(\s*\)\s*\)$/)?.[1];
    if (token) aliasEntries.set(field, token);
  }

  requireFields(aliasEntries, expectedTerminalAliases, file, "fn terminal_palette (as ui.<token>())");

  for (const [field, token] of aliasEntries) {
    result.aliases[kebab(field)] = kebab(token);
    if (!expectedTerminalAliases.includes(field)) {
      result.notices.push(`${file}: new terminal widget color ${field} included as --${kebab(field)}.`);
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// Assembling and writing

/**
 * Read every Kit Tokens source through `readSource(relativePath) → text`.
 */
export function buildKitTokens(readSource, { commit } = {}) {
  const palette = parsePalette(readSource(kitTokenSources.palette));
  const spacing = parseLengthConstants(readSource(kitTokenSources.spacing), {
    file: kitTokenSources.spacing,
    module: "spacing",
    expected: expectedSpacing,
  });
  const radius = parseLengthConstants(readSource(kitTokenSources.radius), {
    file: kitTokenSources.radius,
    module: "radius",
    expected: expectedRadius,
  });
  const size = parseLengthConstants(readSource(kitTokenSources.size), {
    file: kitTokenSources.size,
    module: "size",
    expected: expectedSize,
    scope: { spacing: spacing.values, radius: radius.values },
  });
  const typography = parseTypography(readSource(kitTokenSources.typography));
  const fonts = parseFonts(readSource(kitTokenSources.fonts));
  const terminal = parseTerminalTheme(readSource(kitTokenSources.terminal));

  for (const [alias, token] of Object.entries(terminal.aliases)) {
    if (!(token in palette.colors.dark)) {
      throw new Error(
        `${kitTokenSources.terminal}: terminal color ${alias} takes ui.${token.replaceAll("-", "_")}(), which is not a color of UiPalette.`,
      );
    }
  }

  const tokens = {
    ...(commit ? { source: { commit } } : {}),
    colors: palette.colors,
    shadows: palette.shadows,
    terminal: { dark: terminal.dark, light: terminal.light, aliases: terminal.aliases },
    spacing: mapKeys(spacing.values, (name) => kebab(name)),
    radius: mapKeys(radius.values, (name) => kebab(name)),
    size: mapKeys(size.values, (name) => sizeRenames[name] ?? kebab(name)),
    typography: mapKeys(typography.values, (name) => kebab(name)),
    fonts,
  };

  assertUniqueCssNames(tokens);

  return {
    tokens,
    notices: [
      ...palette.notices,
      ...spacing.notices,
      ...radius.notices,
      ...size.notices,
      ...typography.notices,
      ...terminal.notices,
    ],
  };
}

/**
 * CSS custom properties for the tokens: OTTY Dark on `:root`, OTTY Light on
 * `:root[data-theme="light"]` and, without an explicit theme, when the system
 * prefers light.
 *
 * Element scopes `[data-theme="dark"]:not(:root)` and
 * `[data-theme="light"]:not(:root)` give a part of a page the other theme.
 * They declare the aliases (`--block-line: var(--line)`) again: a `var()`
 * is resolved where it is declared, so the aliases from `:root` would keep the
 * root theme's values inside the element.
 */
export function renderTokensCss(tokens) {
  const themed = (theme) => [
    ...declarations(tokens.colors[theme]),
    ...declarations(tokens.shadows[theme]),
    ...declarations(tokens.terminal[theme]),
  ];
  const aliases = declarations(tokens.terminal.aliases, (token) => `var(--${token})`);
  const shared = [
    ...aliases,
    ...declarations(tokens.spacing, px),
    ...declarations(tokens.radius, px),
    ...declarations(tokens.size, px),
    ...Object.entries(tokens.typography).flatMap(([name, style]) => [
      `--type-${name}-size: ${px(style.size)};`,
      `--type-${name}-line-height: ${px(style.lineHeight)};`,
      `--type-${name}-weight: ${style.weight};`,
    ]),
    `--font-ui: ${cssFontFamily(tokens.fonts.ui)}, ${fontFallbacks.ui};`,
    `--font-mono: ${cssFontFamily(tokens.fonts.mono)}, ${fontFallbacks.mono};`,
  ];
  const block = (selector, lines, indent = "") =>
    [`${indent}${selector} {`, ...lines.map((line) => `${indent}  ${line}`), `${indent}}`].join(
      "\n",
    );
  const light = ["color-scheme: light;", ...themed("light")];
  const elementScope = (theme) => [`color-scheme: ${theme};`, ...themed(theme), ...aliases];
  const origin = tokens.source?.commit ? ` at commit ${tokens.source.commit}` : "";

  return [
    `/* Kit Tokens generated by scripts/generate.mjs from the otty checkout${origin}. Do not edit. */`,
    "",
    block(":root", ["color-scheme: dark;", ...themed("dark"), ...shared]),
    "",
    block(':root[data-theme="light"]', light),
    "",
    // Without JavaScript the page follows the system: Starlight writes
    // data-theme="dark" into the HTML and only its theme script (which also
    // sets data-theme-ready, see the website's src/components/starlight/ThemeProvider.astro)
    // applies the visitor's choice.
    "@media (prefers-color-scheme: light) {",
    block(":root:not([data-theme-ready])", light, "  "),
    "}",
    "",
    block('[data-theme="dark"]:not(:root)', elementScope("dark")),
    "",
    block('[data-theme="light"]:not(:root)', elementScope("light")),
    "",
  ].join("\n");
}

/**
 * The tokens step of generate: read the checkout, write tokens.json and
 * tokens.css into `generatedDirectory`.
 */
export function prepareKitTokens({ ottySource, generatedDirectory, log = console }) {
  for (const output of kitTokenOutputs) {
    rmSync(join(generatedDirectory, output), { force: true });
  }

  const { tokens, notices } = buildKitTokens(
    (relativePath) => readOttySourceFile(ottySource, relativePath),
    { commit: readOttySourceCommit(ottySource) },
  );

  for (const notice of notices) log.warn(`Kit Tokens: ${notice}`);

  mkdirSync(generatedDirectory, { recursive: true });
  writeFileSync(join(generatedDirectory, "tokens.json"), `${JSON.stringify(tokens, null, 2)}\n`);
  writeFileSync(join(generatedDirectory, "tokens.css"), renderTokensCss(tokens));

  return tokens;
}

// ---------------------------------------------------------------------------
// Rust reading helpers

/** Remove comments and `#[cfg(test)]` items, keep everything else. */
export function prepareRust(text) {
  return stripTestItems(stripComments(text));
}

function stripComments(text) {
  let output = "";
  let index = 0;

  while (index < text.length) {
    const literalEnd = skipLiteral(text, index);
    if (literalEnd > index) {
      output += text.slice(index, literalEnd);
      index = literalEnd;
    } else if (text.startsWith("//", index)) {
      const lineEnd = text.indexOf("\n", index);
      index = lineEnd === -1 ? text.length : lineEnd;
    } else if (text.startsWith("/*", index)) {
      let depth = 1;
      index += 2;
      while (index < text.length && depth > 0) {
        if (text.startsWith("/*", index)) {
          depth += 1;
          index += 2;
        } else if (text.startsWith("*/", index)) {
          depth -= 1;
          index += 2;
        } else {
          index += 1;
        }
      }
      output += " ";
    } else {
      output += text[index];
      index += 1;
    }
  }

  return output;
}

function stripTestItems(text) {
  let output = text;
  let start = output.indexOf("#[cfg(test)]");

  while (start !== -1) {
    let index = start + "#[cfg(test)]".length;
    let end = -1;

    while (index < output.length) {
      const literalEnd = skipLiteral(output, index);
      if (literalEnd > index) {
        index = literalEnd;
      } else if (output[index] === ";") {
        end = index + 1;
        break;
      } else if (output[index] === "{") {
        end = findClosing(output, index, "#[cfg(test)] item") + 1;
        break;
      } else {
        index += 1;
      }
    }

    if (end === -1) end = output.length;
    output = output.slice(0, start) + output.slice(end);
    start = output.indexOf("#[cfg(test)]", start);
  }

  return output;
}

/** Index just past a string or char literal starting at `index`, or `index`. */
function skipLiteral(text, index) {
  const rawMatch = /^(?:b|c)?r(#*)"/.exec(text.slice(index, index + 12));
  if (rawMatch && (index === 0 || !/\w/.test(text[index - 1]))) {
    const terminator = `"${rawMatch[1]}`;
    const end = text.indexOf(terminator, index + rawMatch[0].length);
    return end === -1 ? text.length : end + terminator.length;
  }

  if (text[index] === '"') {
    let cursor = index + 1;
    while (cursor < text.length && text[cursor] !== '"') {
      cursor += text[cursor] === "\\" ? 2 : 1;
    }
    return cursor + 1;
  }

  if (text[index] === "'") {
    if (text[index + 1] === "\\") {
      const end = text.indexOf("'", index + 2);
      return end === -1 ? index : end + 1;
    }
    const codePoint = text.codePointAt(index + 1);
    if (codePoint === undefined) return index;
    const width = codePoint > 0xffff ? 2 : 1;
    if (text[index + 1 + width] === "'") return index + 2 + width;
  }

  return index;
}

const closers = { "{": "}", "(": ")", "[": "]" };

function findClosing(text, openIndex, where) {
  const stack = [closers[text[openIndex]]];
  let index = openIndex + 1;

  while (index < text.length) {
    const literalEnd = skipLiteral(text, index);
    if (literalEnd > index) {
      index = literalEnd;
      continue;
    }
    const character = text[index];
    if (character in closers) stack.push(closers[character]);
    else if (character === stack.at(-1)) {
      stack.pop();
      if (stack.length === 0) return index;
    }
    index += 1;
  }

  throw new Error(`${where}: unbalanced brackets.`);
}

/** Split `a: x, b: Y { .. }, ..rest` at top-level commas into a Map. */
function readStructEntries(body) {
  const entries = new Map();
  let depth = 0;
  let start = 0;
  const parts = [];

  for (let index = 0; index < body.length; index += 1) {
    const literalEnd = skipLiteral(body, index);
    if (literalEnd > index) {
      index = literalEnd - 1;
      continue;
    }
    const character = body[index];
    if ("{([".includes(character)) depth += 1;
    else if ("})]".includes(character)) depth -= 1;
    else if (character === "," && depth === 0) {
      parts.push(body.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(body.slice(start));

  for (const part of parts) {
    const match = part.trim().match(/^([a-z_][a-z0-9_]*)\s*:\s*([\s\S]+)$/);
    if (match) entries.set(match[1], match[2].replace(/\s+/g, " ").trim());
  }

  return entries;
}

/** Field entries of the `Self { .. }` built by `fn <fnName>()`. */
function readConstructor(source, fnName, file, where) {
  const header = source.match(
    new RegExp(`\\bfn\\s+${fnName}\\s*\\(\\s*\\)\\s*->\\s*Self\\s*\\{`),
  );
  if (!header) throw missingField(file, `fn ${where.replace(/^.*::/, "")} -> Self (${where})`);

  const bodyOpen = header.index + header[0].length - 1;
  const body = source.slice(bodyOpen + 1, findClosing(source, bodyOpen, `${file}: ${where}`));
  const literal = body.match(/\bSelf\s*\{/);
  if (!literal) throw missingField(file, `the Self { .. } value built by ${where}`);

  const literalOpen = literal.index + literal[0].length - 1;
  return readStructEntries(
    body.slice(literalOpen + 1, findClosing(body, literalOpen, `${file}: ${where}`)),
  );
}

function requireFields(entries, expected, file, where) {
  for (const field of expected) {
    if (!entries.has(field)) throw missingField(file, `${field} in ${where}`);
  }
}

function missingField(file, field) {
  return new Error(
    `${file}: expected ${field}, but it is missing. The kit may have renamed it; update scripts/kit-tokens.mjs to match.`,
  );
}

/**
 * Plain numeric `const NAME: f32 = <number>;` items of a file, such as the
 * `SOFT_LINE_ALPHA` and `CARD_RAISE` of palette.rs.
 *
 * @returns {Map<string, number>}
 */
function readNumberConstants(source) {
  const constants = new Map();
  const pattern = /\bconst\s+([A-Z][A-Z0-9_]*)\s*:\s*f(?:32|64)\s*=\s*([^;]+);/g;
  for (const match of source.matchAll(pattern)) {
    try {
      constants.set(match[1], readNumber(match[2].trim(), `constant ${match[1]}`));
    } catch {
      // Not a plain number; a color that uses it is reported where it is read.
    }
  }
  return constants;
}

/** Arguments of a call, split at the commas outside parentheses. */
function splitArguments(text) {
  const args = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if (char === "," && depth === 0) {
      args.push(text.slice(start, index).trim());
      start = index + 1;
    }
  }
  const last = text.slice(start).trim();
  if (last) args.push(last);
  return args;
}

function readPaletteValue(expression, where, constants = new Map()) {
  const shadow = expression.match(/^(?:[\w:]*::)?Shadow\s*\{([\s\S]*)\}$/);
  if (shadow) {
    const entries = readStructEntries(shadow[1]);
    for (const field of ["color", "offset", "blur_radius"]) {
      if (!entries.has(field)) throw new Error(`${where}: Shadow has no ${field}.`);
    }
    const offset = entries
      .get("offset")
      .match(/^(?:[\w:]*::)?Vector::new\(\s*([^,]+),\s*([^)]+?)\s*\)$/);
    if (!offset) throw new Error(`${where}: cannot read Shadow offset ${entries.get("offset")}.`);
    const x = readNumber(offset[1], `${where} offset x`);
    const y = readNumber(offset[2], `${where} offset y`);
    const blur = readNumber(entries.get("blur_radius"), `${where} blur_radius`);
    const color = readColor(entries.get("color"), `${where} color`, constants);
    return { kind: "shadow", css: `${px(x)} ${px(y)} ${px(blur)} ${color}` };
  }

  return { kind: "color", css: readColor(expression, where, constants) };
}

/** An `iced::Color` expression as red, green, blue (0-255) and alpha. */
function readRgba(expression, where, constants = new Map()) {
  const css = readColor(expression, where, constants);
  const hex = css.match(/^#([0-9a-f]{6})$/);
  if (hex) {
    const value = Number.parseInt(hex[1], 16);
    return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff, 1];
  }
  const rgba = css.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/);
  if (rgba) return rgba.slice(1).map(Number);
  throw new Error(`${where}: cannot read color ${expression}.`);
}

/** A Rust `iced::Color` expression as a CSS color. */
function readColor(expression, where, constants = new Map()) {
  // palette.rs `raised(canvas, overlay)`: `canvas` moved CARD_RAISE of the
  // way toward `overlay` (the color of `surface-card`).
  const raised = expression.match(/^raised\(([\s\S]*)\)$/);
  if (raised) {
    const args = splitArguments(raised[1]);
    if (args.length !== 2) throw new Error(`${where}: cannot read color ${expression}.`);
    if (!constants.has("CARD_RAISE")) throw new Error(`${where}: cannot read CARD_RAISE in ${expression}.`);
    const share = constants.get("CARD_RAISE");
    const canvas = readRgba(args[0], where, constants);
    const overlay = readRgba(args[1], where, constants);
    return cssRgb(
      [0, 1, 2].map((channel) => Math.round(canvas[channel] + (overlay[channel] - canvas[channel]) * share)),
      1,
    );
  }

  const macro = expression.match(/^(?:iced::)?color!\(([^)]*)\)$/);
  if (macro) {
    const args = macro[1].split(",").map((arg) => arg.trim()).filter(Boolean);

    if (args.length <= 2 && /^0x[0-9a-fA-F]{6}$/.test(args[0] ?? "")) {
      const value = Number.parseInt(args[0].slice(2), 16);
      const rgb = [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
      const alpha = args.length === 2 ? readNumber(args[1], `${where} alpha`, constants) : 1;
      return cssRgb(rgb, alpha);
    }

    if (args.length === 3 || args.length === 4) {
      const rgb = args.slice(0, 3).map((arg) => readNumber(arg, `${where} channel`));
      const alpha = args.length === 4 ? readNumber(args[3], `${where} alpha`, constants) : 1;
      return cssRgb(rgb, alpha);
    }
  }

  const named = expression.match(/^(?:[\w:]*::)?Color::(BLACK|WHITE|TRANSPARENT)$/)?.[1];
  if (named === "BLACK") return "#000000";
  if (named === "WHITE") return "#ffffff";
  if (named === "TRANSPARENT") return "transparent";

  throw new Error(`${where}: cannot read color ${expression}.`);
}

function cssHexColor(hex, where) {
  const digits = hex.slice(1).toLowerCase();
  if (digits.length === 6) return `#${digits}`;
  if (digits.length === 3) return `#${[...digits].map((digit) => digit + digit).join("")}`;
  if (digits.length === 8) {
    const value = Number.parseInt(digits, 16);
    return cssRgb(
      [(value >>> 24) & 0xff, (value >> 16) & 0xff, (value >> 8) & 0xff],
      Math.round(((value & 0xff) / 255) * 1000) / 1000,
    );
  }
  throw new Error(`${where}: cannot read color ${hex}.`);
}

function cssRgb([red, green, blue], alpha) {
  if (alpha >= 1) {
    return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
  }
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function readNumber(expression, where, constants = new Map()) {
  const value = evaluateExpression(expression, {
    where,
    lookup: (path) => {
      if (constants.has(path)) return constants.get(path);
      throw new Error(`${where}: cannot read ${path} in ${expression}.`);
    },
  });
  return value;
}

/** Evaluate `+ - * /`, parentheses, numeric literals and constant paths. */
function evaluateExpression(expression, { where, lookup }) {
  const tokens = [];
  const tokenPattern =
    /\s*(?:(\d[\d_]*(?:\.[\d_]*)?(?:[eE][+-]?\d+)?)(?:_?(?:f32|f64|u8|u16|u32|i32|usize))?|((?:[A-Za-z_]\w*::)*[A-Za-z_]\w*)|([-+*/()]))\s*/y;
  let index = 0;

  while (index < expression.length) {
    tokenPattern.lastIndex = index;
    const match = tokenPattern.exec(expression);
    if (!match || match[0].length === 0) {
      throw new Error(`${where}: cannot read value ${expression}.`);
    }
    if (match[1] !== undefined) tokens.push({ number: Number(match[1].replaceAll("_", "")) });
    else if (match[2] !== undefined) tokens.push({ path: match[2] });
    else tokens.push({ operator: match[3] });
    index = tokenPattern.lastIndex;
  }

  let position = 0;
  const peek = () => tokens[position];
  const fail = () => {
    throw new Error(`${where}: cannot read value ${expression}.`);
  };

  const primary = () => {
    const token = tokens[position++];
    if (!token) fail();
    if (token.number !== undefined) return token.number;
    if (token.path !== undefined) return lookup(token.path);
    if (token.operator === "-") return -primary();
    if (token.operator === "(") {
      const value = sum();
      if (tokens[position++]?.operator !== ")") fail();
      return value;
    }
    return fail();
  };
  const product = () => {
    let value = primary();
    while (peek()?.operator === "*" || peek()?.operator === "/") {
      const operator = tokens[position++].operator;
      const right = primary();
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  };
  const sum = () => {
    let value = product();
    while (peek()?.operator === "+" || peek()?.operator === "-") {
      const operator = tokens[position++].operator;
      const right = product();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  };

  const value = sum();
  if (position !== tokens.length || !Number.isFinite(value)) fail();
  return value;
}

// ---------------------------------------------------------------------------
// CSS helpers

/** `SURFACE_CANVAS` or `surface_canvas` → `surface-canvas`. */
export function kebab(name) {
  return name.toLowerCase().replaceAll("_", "-");
}

function px(value) {
  return `${Math.round(value * 1000) / 1000}px`;
}

function cssFontFamily(name) {
  return `"${name.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;
}

function declarations(group, format = (value) => value) {
  return Object.entries(group).map(([name, value]) => `--${name}: ${format(value)};`);
}

function mapKeys(object, rename) {
  return Object.fromEntries(Object.entries(object).map(([key, value]) => [rename(key), value]));
}

function assertUniqueCssNames(tokens) {
  const owners = new Map();
  const claim = (name, owner) => {
    if (owners.has(name)) {
      throw new Error(
        `Kit Tokens: --${name} would be defined by both ${owners.get(name)} and ${owner}. Add a rename in scripts/kit-tokens.mjs.`,
      );
    }
    owners.set(name, owner);
  };

  for (const name of Object.keys(tokens.colors.dark)) claim(name, kitTokenSources.palette);
  for (const name of Object.keys(tokens.shadows.dark)) claim(name, kitTokenSources.palette);
  for (const name of Object.keys(tokens.terminal.dark)) claim(name, kitTokenSources.terminal);
  for (const name of Object.keys(tokens.terminal.aliases)) claim(name, kitTokenSources.terminal);
  for (const name of Object.keys(tokens.spacing)) claim(name, kitTokenSources.spacing);
  for (const name of Object.keys(tokens.radius)) claim(name, kitTokenSources.radius);
  for (const name of Object.keys(tokens.size)) claim(name, kitTokenSources.size);
  for (const name of Object.keys(tokens.typography)) {
    for (const part of ["size", "line-height", "weight"]) {
      claim(`type-${name}-${part}`, kitTokenSources.typography);
    }
  }
  claim("font-ui", kitTokenSources.fonts);
  claim("font-mono", kitTokenSources.fonts);
}
