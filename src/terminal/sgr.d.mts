/**
 * CSS color of the theme color `name` (`red`, `bright-red`, `foreground`).
 * @param {string} name
 * @returns {string}
 */
export function themeColor(name: string): string;
/**
 * Color `index` of the 256-color table: 0-15 are the theme's colors, the
 * rest are computed like `build_ansi256_colors()`.
 * @param {number} index
 * @returns {string | undefined} undefined for an index outside 0-255.
 */
export function ansi256Color(index: number): string | undefined;
/**
 * Columns a character takes: 0 for a combining mark, 2 for a wide East
 * Asian character or emoji, 1 otherwise. A small table, enough for output
 * of ordinary commands.
 * @param {number} codePoint
 * @returns {0 | 1 | 2}
 */
export function charWidth(codePoint: number): 0 | 1 | 2;
/**
 * Apply one SGR sequence (the text between `ESC [` and `m`) to `style`.
 * @param {SgrStyle} style
 * @param {string} paramText
 * @returns {SgrStyle} a new style
 */
export function applySgr(style: SgrStyle, paramText: string): SgrStyle;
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
export function parseSgr(input: string, options?: {
    style?: SgrStyle;
    keepTrailingBlanks?: boolean;
}): SgrLine[];
/**
 * Cut `line` into rows of at most `columns` columns, the way a terminal of
 * that width wraps it. A wide character that does not fit at the end of a
 * row goes to the next one.
 * @param {SgrLine} line
 * @param {number} columns
 * @returns {SgrLine[]}
 */
export function wrapLine(line: SgrLine, columns: number): SgrLine[];
/**
 * The CSS a run is drawn with, following `resolve_text_style` in
 * `text/runs.rs`: dim draws the foreground at 70 % alpha, then inverse
 * swaps foreground and background; bold picks the bold face, italic the
 * italic style. `background` is undefined when the cell has the default
 * background, which lets a block background show.
 * @param {SgrStyle} style
 * @returns {{ color: string, background: string | undefined, fontWeight: number | undefined, fontStyle: string | undefined }}
 */
export function runCss(style: SgrStyle): {
    color: string;
    background: string | undefined;
    fontWeight: number | undefined;
    fontStyle: string | undefined;
};
/**
 * The text of `input` without any escape sequence, line by line.
 * @param {string} input
 * @returns {string[]}
 */
export function plainLines(input: string): string[];
/** Names of the eight base colors, in SGR order (30-37). */
export const ANSI_COLOR_NAMES: readonly string[];
/** Columns between two tab stops. */
export const TAB_WIDTH: 8;
export type EscapeSequence = {
    kind: "sgr" | "erase-line" | "other";
    params: string;
    /**
     * Index just after the sequence.
     */
    end: number;
};
export type SgrStyle = {
    /**
     * Foreground as a CSS color (`var(--ansi-red)`, `#5f87af`); none is the default foreground.
     */
    fg?: string | undefined;
    /**
     * Background as a CSS color; none is the default background.
     */
    bg?: string | undefined;
    bold?: boolean | undefined;
    dim?: boolean | undefined;
    italic?: boolean | undefined;
    underline?: boolean | undefined;
    inverse?: boolean | undefined;
};
/**
 * A piece of one line in one style.
 */
export type SgrRun = {
    /**
     * The characters of the run.
     */
    text: string;
    /**
     * The column the run starts at.
     */
    column: number;
    /**
     * How many columns the run takes (a wide character takes two).
     */
    width: number;
    style: SgrStyle;
};
/**
 * One line of output.
 */
export type SgrLine = {
    /**
     * Runs from left to right; columns not covered by a run are blank.
     */
    runs: SgrRun[];
    /**
     * Columns from the left edge to the end of the last run.
     */
    width: number;
};
export type Cell = {
    ch: string;
    style: SgrStyle;
    /**
     * The right half of a wide character.
     */
    spacer?: boolean | undefined;
};
