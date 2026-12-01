// SGR parser of the Lite Terminal: turns the raw output of a Recording into
// lines of styled runs, the way the terminal of OTTY colors its cells.
//
// Plain ESM with JSDoc types, so `node --test` imports it without a build.
//
// What the Rust code does, and so what this file does:
// - The 16 colors and the default colors are the theme's own
//   (`Theme::get_color` in `crates/ui/terminal/src/theme.rs`); here they are
//   the `--ansi-*` variables of `src/generated/tokens.css`.
// - Colors 16-255 of the 256-color table are computed, never themed
//   (`build_ansi256_colors()` in the same file): a 6x6x6 cube of
//   `0 or n * 40 + 55` per channel, then 24 grays of `i * 10 + 8`.
// - Bold only picks the bold face; it does not brighten the color
//   (`StdColor::to_bright` in `crates/escape/src/color.rs` is never called;
//   `resolve_text_style` in `text/runs.rs` only sets `FontWeight::Bold`).
// - Dim keeps the color and draws the foreground at 70 % alpha
//   (`foreground.a *= 0.7` in `text/runs.rs`), before inverse swaps it with
//   the background. The `--ansi-dim-*` colors are not used by the widget.
// - Underline is kept on the run but the widget draws no underline for it
//   (it underlines only a hovered hyperlink), so the renderer ignores it.
//
// Out of scope (spec, Decision 5): cursor movement and full-screen programs.
// Every CSI other than SGR and "erase in line" is dropped, and so are OSC
// (titles, OSC 133 prompt marks, hyperlinks), DCS, SOS, PM and APC strings.

/** Names of the eight base colors, in SGR order (30-37). */
export const ANSI_COLOR_NAMES = Object.freeze([
  "black",
  "red",
  "green",
  "yellow",
  "blue",
  "magenta",
  "cyan",
  "white",
]);

/** Columns between two tab stops. */
export const TAB_WIDTH = 8;

/**
 * @typedef {object} SgrStyle
 * @property {string} [fg] Foreground as a CSS color (`var(--ansi-red)`, `#5f87af`); none is the default foreground.
 * @property {string} [bg] Background as a CSS color; none is the default background.
 * @property {boolean} [bold]
 * @property {boolean} [dim]
 * @property {boolean} [italic]
 * @property {boolean} [underline]
 * @property {boolean} [inverse]
 */

/**
 * A piece of one line in one style.
 * @typedef {object} SgrRun
 * @property {string} text The characters of the run.
 * @property {number} column The column the run starts at.
 * @property {number} width How many columns the run takes (a wide character takes two).
 * @property {SgrStyle} style
 */

/**
 * One line of output.
 * @typedef {object} SgrLine
 * @property {SgrRun[]} runs Runs from left to right; columns not covered by a run are blank.
 * @property {number} width Columns from the left edge to the end of the last run.
 */

/**
 * @typedef {object} Cell
 * @property {string} ch
 * @property {SgrStyle} style
 * @property {boolean} [spacer] The right half of a wide character.
 */

/** @type {SgrStyle} */
const DEFAULT_STYLE = Object.freeze({});

/**
 * CSS color of the theme color `name` (`red`, `bright-red`, `foreground`).
 * @param {string} name
 * @returns {string}
 */
export function themeColor(name) {
  return `var(--ansi-${name})`;
}

/**
 * Color `index` of the 256-color table: 0-15 are the theme's colors, the
 * rest are computed like `build_ansi256_colors()`.
 * @param {number} index
 * @returns {string | undefined} undefined for an index outside 0-255.
 */
export function ansi256Color(index) {
  if (!Number.isInteger(index) || index < 0 || index > 255) {
    return undefined;
  }
  if (index < 8) {
    return themeColor(ANSI_COLOR_NAMES[index]);
  }
  if (index < 16) {
    return themeColor(`bright-${ANSI_COLOR_NAMES[index - 8]}`);
  }
  if (index < 232) {
    const cube = index - 16;
    const level = (/** @type {number} */ step) => (step === 0 ? 0 : step * 40 + 55);
    return hex(level(Math.floor(cube / 36)), level(Math.floor(cube / 6) % 6), level(cube % 6));
  }
  const gray = (index - 232) * 10 + 8;
  return hex(gray, gray, gray);
}

/**
 * @param {number} r
 * @param {number} g
 * @param {number} b
 */
function hex(r, g, b) {
  return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Columns a character takes: 0 for a combining mark, 2 for a wide East
 * Asian character or emoji, 1 otherwise. A small table, enough for output
 * of ordinary commands.
 * @param {number} codePoint
 * @returns {0 | 1 | 2}
 */
export function charWidth(codePoint) {
  if (
    (codePoint >= 0x0300 && codePoint <= 0x036f) ||
    (codePoint >= 0x1ab0 && codePoint <= 0x1aff) ||
    (codePoint >= 0x20d0 && codePoint <= 0x20ff) ||
    (codePoint >= 0xfe00 && codePoint <= 0xfe0f) ||
    (codePoint >= 0xfe20 && codePoint <= 0xfe2f) ||
    codePoint === 0x200d
  ) {
    return 0;
  }
  if (
    (codePoint >= 0x1100 && codePoint <= 0x115f) ||
    (codePoint >= 0x2e80 && codePoint <= 0x303e) ||
    (codePoint >= 0x3041 && codePoint <= 0x33ff) ||
    (codePoint >= 0x3400 && codePoint <= 0x4dbf) ||
    (codePoint >= 0x4e00 && codePoint <= 0x9fff) ||
    (codePoint >= 0xa000 && codePoint <= 0xa4cf) ||
    (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
    (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
    (codePoint >= 0xfe30 && codePoint <= 0xfe4f) ||
    (codePoint >= 0xff00 && codePoint <= 0xff60) ||
    (codePoint >= 0xffe0 && codePoint <= 0xffe6) ||
    (codePoint >= 0x1f300 && codePoint <= 0x1f64f) ||
    (codePoint >= 0x1f900 && codePoint <= 0x1f9ff) ||
    (codePoint >= 0x20000 && codePoint <= 0x3fffd)
  ) {
    return 2;
  }
  return 1;
}

/**
 * Apply one SGR sequence (the text between `ESC [` and `m`) to `style`.
 * @param {SgrStyle} style
 * @param {string} paramText
 * @returns {SgrStyle} a new style
 */
export function applySgr(style, paramText) {
  /** @type {SgrStyle} */
  let next = { ...style };
  // Each parameter may carry colon sub-parameters (`38:2::255:0:0`).
  const params = (paramText === "" ? "0" : paramText)
    .split(";")
    .map((param) => param.split(":").map((part) => (part === "" ? undefined : Number(part))));

  for (let index = 0; index < params.length; index += 1) {
    const [code = 0, ...sub] = params[index];

    if (code === 0) next = {};
    else if (code === 1) next.bold = true;
    else if (code === 2) next.dim = true;
    else if (code === 3) next.italic = true;
    else if (code === 4) next.underline = sub.length === 0 || (sub[0] ?? 0) > 0;
    else if (code === 7) next.inverse = true;
    else if (code === 21) next.underline = true;
    else if (code === 22) {
      delete next.bold;
      delete next.dim;
    } else if (code === 23) delete next.italic;
    else if (code === 24) delete next.underline;
    else if (code === 27) delete next.inverse;
    else if (code >= 30 && code <= 37) next.fg = themeColor(ANSI_COLOR_NAMES[code - 30]);
    else if (code === 39) delete next.fg;
    else if (code >= 40 && code <= 47) next.bg = themeColor(ANSI_COLOR_NAMES[code - 40]);
    else if (code === 49) delete next.bg;
    else if (code >= 90 && code <= 97) next.fg = themeColor(`bright-${ANSI_COLOR_NAMES[code - 90]}`);
    else if (code >= 100 && code <= 107) next.bg = themeColor(`bright-${ANSI_COLOR_NAMES[code - 100]}`);
    else if (code === 38 || code === 48 || code === 58) {
      const { color, consumed } = extendedColor(sub, params, index);
      index += consumed;
      if (color !== undefined && code === 38) next.fg = color;
      if (color !== undefined && code === 48) next.bg = color;
      // 58 is the underline color, which the widget does not draw.
    }
    // Blink, hidden, strikeout, overline and the rest are not drawn by the
    // widget and are dropped.
  }

  return next;
}

/**
 * Read the color of `38`, `48` or `58`, either from its colon
 * sub-parameters or from the parameters after it.
 * @param {(number | undefined)[]} sub
 * @param {(number | undefined)[][]} params
 * @param {number} index
 * @returns {{ color: string | undefined, consumed: number }}
 */
function extendedColor(sub, params, index) {
  if (sub.length > 0) {
    const [kind, ...values] = sub;
    if (kind === 5) return { color: ansi256Color(values[0] ?? -1), consumed: 0 };
    if (kind === 2) {
      // `38:2:r:g:b` or `38:2:colorspace:r:g:b`.
      const rgb = values.length >= 4 ? values.slice(1, 4) : values.slice(0, 3);
      return { color: rgbColor(rgb), consumed: 0 };
    }
    return { color: undefined, consumed: 0 };
  }

  const next = (/** @type {number} */ offset) => params[index + offset]?.[0];
  const kind = next(1);
  if (kind === 5) return { color: ansi256Color(next(2) ?? -1), consumed: 2 };
  if (kind === 2) return { color: rgbColor([next(2), next(3), next(4)]), consumed: 4 };
  return { color: undefined, consumed: kind === undefined ? 0 : 1 };
}

/**
 * @param {(number | undefined)[]} rgb
 * @returns {string | undefined}
 */
function rgbColor(rgb) {
  if (rgb.length < 3) return undefined;
  const channels = rgb.map((channel) => channel ?? 0);
  if (channels.some((channel) => !Number.isInteger(channel) || channel < 0 || channel > 255)) {
    return undefined;
  }
  return hex(channels[0], channels[1], channels[2]);
}

/**
 * @param {SgrStyle} a
 * @param {SgrStyle} b
 */
function sameStyle(a, b) {
  return (
    a.fg === b.fg &&
    a.bg === b.bg &&
    !a.bold === !b.bold &&
    !a.dim === !b.dim &&
    !a.italic === !b.italic &&
    !a.underline === !b.underline &&
    !a.inverse === !b.inverse
  );
}

/**
 * Whether a blank cell in `style` shows nothing: no background and no
 * inverse.
 * @param {SgrStyle} style
 */
function isInvisibleBlank(style) {
  return style.bg === undefined && !style.inverse;
}

/**
 * Parse raw terminal output into lines of styled runs.
 *
 * `\n` and `\r\n` end a line; a lone `\r` goes back to the start of the
 * line, so what follows overwrites it (progress bars); `\b` steps back one
 * column; `\t` moves to the next stop of {@link TAB_WIDTH} columns. A last
 * line break does not start an empty line. Trailing blanks without a
 * background are left out of the runs, unless `keepTrailingBlanks`: a
 * prompt such as "➜  ~ " ends with a space the shell printed, and the
 * cursor stands after it, one cell to the right of "~".
 *
 * @param {string} input
 * @param {{ style?: SgrStyle, keepTrailingBlanks?: boolean }} [options] the style the text starts in; whether to keep blanks at the end of a line.
 * @returns {SgrLine[]}
 */
export function parseSgr(input, options = {}) {
  /** @type {Cell[][]} */
  const lines = [];
  /** @type {Cell[]} */
  let cells = [];
  let column = 0;
  /** @type {SgrStyle} */
  let style = options.style ?? DEFAULT_STYLE;

  const put = (/** @type {string} */ ch, /** @type {number} */ width) => {
    if (width === 0) {
      const previous = cells[column - 1]?.spacer ? cells[column - 2] : cells[column - 1];
      if (previous) previous.ch += ch;
      return;
    }
    while (cells.length < column) cells.push({ ch: " ", style: DEFAULT_STYLE });
    cells[column] = { ch, style };
    if (width === 2) cells[column + 1] = { ch: "", style, spacer: true };
    column += width;
  };
  const endLine = () => {
    lines.push(cells);
    cells = [];
    column = 0;
  };

  let index = 0;
  while (index < input.length) {
    const ch = input[index];
    const code = ch.charCodeAt(0);

    if (ch === "\x1b" || ch === "\x9b" || ch === "\x9d") {
      const sequence = readEscape(input, index);
      index = sequence.end;
      if (sequence.kind === "sgr") style = applySgr(style, sequence.params);
      if (sequence.kind === "erase-line") {
        const mode = Number(sequence.params || 0);
        if (mode === 0) cells.length = Math.min(cells.length, column);
        if (mode === 1) for (let at = 0; at <= column && at < cells.length; at += 1) cells[at] = { ch: " ", style: DEFAULT_STYLE };
        if (mode === 2) cells = [];
      }
      continue;
    }

    if (ch === "\r" && input[index + 1] === "\n") {
      endLine();
      index += 2;
      continue;
    }
    if (ch === "\n") endLine();
    else if (ch === "\r") column = 0;
    else if (ch === "\b") column = Math.max(0, column - 1);
    else if (ch === "\t") {
      const stop = (Math.floor(column / TAB_WIDTH) + 1) * TAB_WIDTH;
      while (cells.length < stop && cells.length <= column) cells.push({ ch: " ", style: DEFAULT_STYLE });
      column = stop;
    } else if (code >= 0x20 && code !== 0x7f && !(code >= 0x80 && code < 0xa0)) {
      const codePoint = /** @type {number} */ (input.codePointAt(index));
      const text = String.fromCodePoint(codePoint);
      put(text, charWidth(codePoint));
      index += text.length;
      continue;
    }
    // Other C0 and C1 controls (BEL, SO, SI, ...) are dropped.
    index += 1;
  }
  if (cells.length > 0 || column > 0) endLine();

  const keep = options.keepTrailingBlanks ?? false;
  return lines.map((line) => toLine(line, keep));
}

/**
 * @typedef {object} EscapeSequence
 * @property {"sgr" | "erase-line" | "other"} kind
 * @property {string} params
 * @property {number} end Index just after the sequence.
 */

/**
 * Read the escape sequence that starts at `start`.
 * @param {string} input
 * @param {number} start
 * @returns {EscapeSequence}
 */
function readEscape(input, start) {
  const first = input[start];
  let index = start + 1;
  /** @type {string | undefined} */
  let introducer;

  if (first === "\x9b") introducer = "[";
  else if (first === "\x9d") introducer = "]";
  else {
    introducer = input[index];
    index += 1;
  }

  if (introducer === undefined) return { kind: "other", params: "", end: input.length };

  if (introducer === "[") {
    const paramsStart = index;
    while (index < input.length && /[0-?]/.test(input[index])) index += 1;
    const params = input.slice(paramsStart, index);
    while (index < input.length && /[ -/]/.test(input[index])) index += 1;
    const final = input[index];
    const end = Math.min(index + 1, input.length);
    // A private prefix (`?`, `>`, `<`, `=`) marks a mode, not a style.
    const isPrivate = /^[<=>?]/.test(params);
    if (final === "m" && !isPrivate) return { kind: "sgr", params, end };
    if (final === "K" && !isPrivate) return { kind: "erase-line", params, end };
    return { kind: "other", params, end };
  }

  if (introducer === "]" || introducer === "P" || introducer === "X" || introducer === "^" || introducer === "_") {
    // A string up to BEL (OSC only), ESC \ or the 8-bit ST.
    while (index < input.length) {
      const ch = input[index];
      if (ch === "\x07" && introducer === "]") return { kind: "other", params: "", end: index + 1 };
      if (ch === "\x9c") return { kind: "other", params: "", end: index + 1 };
      if (ch === "\x1b" && input[index + 1] === "\\") return { kind: "other", params: "", end: index + 2 };
      index += 1;
    }
    return { kind: "other", params: "", end: input.length };
  }

  // `ESC ( B` and the like: intermediates, then one final byte.
  index -= 1;
  while (index < input.length && /[ -/]/.test(input[index])) index += 1;
  return { kind: "other", params: "", end: Math.min(index + 1, input.length) };
}

/**
 * Merge the cells of a line into runs of one style.
 * @param {Cell[]} cells
 * @param {boolean} keepTrailingBlanks keep the blanks at the end of the line.
 * @returns {SgrLine}
 */
function toLine(cells, keepTrailingBlanks) {
  let end = cells.length;
  while (!keepTrailingBlanks && end > 0 && cells[end - 1].ch === " " && isInvisibleBlank(cells[end - 1].style)) end -= 1;

  /** @type {SgrRun[]} */
  const runs = [];
  for (let column = 0; column < end; column += 1) {
    const cell = cells[column];
    const last = runs[runs.length - 1];
    if (cell.spacer) {
      if (last) last.width += 1;
      continue;
    }
    if (last && sameStyle(last.style, cell.style)) {
      last.text += cell.ch;
      last.width += 1;
    } else {
      runs.push({ text: cell.ch, column, width: 1, style: cell.style });
    }
  }

  return { runs, width: end };
}

/**
 * Cut `line` into rows of at most `columns` columns, the way a terminal of
 * that width wraps it. A wide character that does not fit at the end of a
 * row goes to the next one.
 * @param {SgrLine} line
 * @param {number} columns
 * @returns {SgrLine[]}
 */
export function wrapLine(line, columns) {
  if (!(columns > 0) || line.width <= columns) return [line];

  /** @type {SgrRun[][]} */
  const rows = [];
  // How far the characters moved right: a wide character that does not fit
  // at the end of a row starts the next one.
  let shift = 0;

  for (const run of line.runs) {
    let column = run.column;
    for (const ch of run.text) {
      const width = charWidth(/** @type {number} */ (ch.codePointAt(0)));
      const lastRow = rows[rows.length - 1];
      const last = lastRow?.[lastRow.length - 1];
      if (width === 0) {
        if (last) last.text += ch;
        continue;
      }
      let position = column + shift;
      if ((position % columns) + width > columns) {
        shift += columns - (position % columns);
        position = column + shift;
      }
      const rowIndex = Math.floor(position / columns);
      const at = position % columns;
      while (rows.length <= rowIndex) rows.push([]);
      const row = rows[rowIndex];
      const previous = row[row.length - 1];
      if (previous && previous.style === run.style && previous.column + previous.width === at) {
        previous.text += ch;
        previous.width += width;
      } else {
        row.push({ text: ch, column: at, width, style: run.style });
      }
      column += width;
    }
  }

  return rows.map((runs) => ({
    runs,
    width: runs.reduce((max, run) => Math.max(max, run.column + run.width), 0),
  }));
}

/**
 * The CSS a run is drawn with, following `resolve_text_style` in
 * `text/runs.rs`: dim draws the foreground at 70 % alpha, then inverse
 * swaps foreground and background; bold picks the bold face, italic the
 * italic style. `background` is undefined when the cell has the default
 * background, which lets a block background show.
 * @param {SgrStyle} style
 * @returns {{ color: string, background: string | undefined, fontWeight: number | undefined, fontStyle: string | undefined }}
 */
export function runCss(style) {
  let color = style.fg ?? themeColor("foreground");
  let background = style.bg;
  if (style.dim) color = `color-mix(in srgb, ${color} 70%, transparent)`;
  if (style.inverse) {
    const swapped = background ?? themeColor("background");
    background = color;
    color = swapped;
  }

  return {
    color,
    background,
    fontWeight: style.bold ? 700 : undefined,
    fontStyle: style.italic ? "italic" : undefined,
  };
}

/**
 * The text of `input` without any escape sequence, line by line.
 * @param {string} input
 * @returns {string[]}
 */
export function plainLines(input) {
  return parseSgr(input).map((line) => {
    let text = "";
    for (const run of line.runs) {
      text = text.padEnd(run.column, " ") + run.text;
    }
    return text;
  });
}
