// What a BlockStatusLine and a BlockHeader show in a narrow pane: a port of
// crates/ui/kit/src/components/block_fit.rs. The Rust components measure the
// parts with the font; on the server there is no font to measure, so the
// widths here are estimates from the average advance of the fonts.

import { FONT_SIZE, GLYPH_ADVANCE_EM } from "./metrics";

/** `COMMAND_START_CHARS` and `ELLIPSIS`. */
const COMMAND_START_CHARS = 8;
export const ELLIPSIS = "…";

/** Estimated width of `text` in Noto Sans at `size` px: 0.55 em a character, 0.26 em a space. */
export function uiTextWidth(text: string, size: number): number {
  let em = 0;
  for (const ch of text) em += ch === " " ? 0.26 : 0.55;
  return em * size;
}

/** Width of `text` in JetBrains Mono at the terminal size (no grid fit in the header). */
export function monoTextWidth(text: string, size = FONT_SIZE): number {
  return [...text].length * GLYPH_ADVANCE_EM * size;
}

function rowWidth(parts: (number | undefined)[], gap: number): number {
  const shown = parts.filter((part): part is number => part !== undefined);
  return shown.reduce((sum, part) => sum + part, 0) + Math.max(0, shown.length - 1) * gap;
}

export interface StatusLineWidths {
  icon?: number;
  word?: number;
  duration: number;
  badge?: number;
  gap: number;
  badgeGap: number;
}

export interface StatusLineParts {
  word: boolean;
  duration: boolean;
  badge: boolean;
}

/** `StatusLineParts::fit`: the badge goes first, then the duration; the word stays while it fits. */
export function fitStatusLine(available: number, widths: StatusLineWidths): StatusLineParts {
  const width = (parts: StatusLineParts) => {
    const status = rowWidth(
      [widths.icon, parts.word ? widths.word : undefined, parts.duration ? widths.duration : undefined],
      widths.gap,
    );
    const badge = parts.badge ? widths.badge : undefined;
    if (badge === undefined) return status;
    return status > 0 ? status + widths.badgeGap + badge : badge;
  };
  const candidates: StatusLineParts[] = [
    { word: true, duration: true, badge: true },
    { word: true, duration: true, badge: false },
    { word: true, duration: false, badge: false },
  ];
  const parts = candidates.find((candidate) => width(candidate) <= available) ?? {
    word: false,
    duration: false,
    badge: false,
  };

  return {
    word: parts.word && widths.word !== undefined,
    duration: parts.duration,
    badge: parts.badge && widths.badge !== undefined,
  };
}

export interface HeaderWidths {
  icon?: number;
  commandStart: number;
  commandCut: number;
  linesAbove?: number;
  outcome: number;
  button?: number;
  gap: number;
}

export interface HeaderParts {
  command: boolean;
  linesAbove: boolean;
  outcome: boolean;
  button: boolean;
}

/** `HeaderParts::fit`: the command is cut first, then "N lines above", then the outcome, then the command; the button goes last. */
export function fitHeader(available: number, widths: HeaderWidths): HeaderParts {
  const width = (parts: HeaderParts) => {
    const command = parts.linesAbove || parts.outcome ? widths.commandStart : widths.commandCut;
    return rowWidth(
      [
        widths.icon,
        parts.command ? command : undefined,
        parts.linesAbove ? widths.linesAbove : undefined,
        parts.outcome ? widths.outcome : undefined,
        parts.button ? widths.button : undefined,
      ],
      widths.gap,
    );
  };
  const candidates: HeaderParts[] = [
    { command: true, linesAbove: true, outcome: true, button: true },
    { command: true, linesAbove: false, outcome: true, button: true },
    { command: true, linesAbove: false, outcome: false, button: true },
    { command: false, linesAbove: false, outcome: false, button: true },
  ];
  const parts = candidates.find((candidate) => width(candidate) <= available) ?? {
    command: false,
    linesAbove: false,
    outcome: false,
    button: false,
  };

  return {
    ...parts,
    linesAbove: parts.linesAbove && widths.linesAbove !== undefined,
    button: parts.button && widths.button !== undefined,
  };
}

/** `command_start`: the first 8 characters and "…", or all of a shorter command. */
export function commandStart(command: string): string {
  const chars = [...command];
  return chars.length > COMMAND_START_CHARS ? `${chars.slice(0, COMMAND_START_CHARS).join("")}${ELLIPSIS}` : command;
}
