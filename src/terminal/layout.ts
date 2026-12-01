// Where the rows, blocks, status lines, sticky header and scroll mark of a
// pane lie: a port of `RowLayout` (crates/ui/terminal/src/row_layout.rs),
// `block_rects` (block_layout.rs), `ScrollMark` (scroll_mark.rs) and
// `sticky_header` (crates/app/features/terminal/src/model.rs). Pure
// functions of the props, so the first frame renders on the server.

import { parseSgr, wrapLine, type SgrLine } from "./sgr.mjs";
import {
  BLOCK_GAP,
  BLOCK_GAP_BELOW,
  CELL_HEIGHT,
  SCROLL_MARK_MIN_HEIGHT,
} from "./metrics";
import { stateOf, type BlockState, type Recording } from "./recording";

/** A command block of a pane: a Recording and the state it is drawn in. */
export interface TerminalBlock {
  recording: Recording;
  /** How the command ended; derived from `recording.exit` when absent. */
  state?: BlockState;
  /** Duration text (`0.2 s`, `12 s`); written from `recording.durationMs` when absent. */
  duration?: string;
  /** The pointer is over the block: hovered background and the fold arrow. */
  hovered?: boolean;
  /** The block is selected: selected background. */
  selected?: boolean;
  /** Only the status line and the command lines show; the status says "N lines hidden". */
  folded?: boolean;
  /** Whether the block has the status line above its command. Every command a shell started has one. Default true. */
  showStatusLine?: boolean;
}

/** The live prompt at the bottom of a pane: the prompt block of the shell. */
export interface TerminalPrompt {
  /** Raw prompt text with SGR. */
  prompt?: string;
  /** What is typed after the prompt. */
  input?: string;
}

/** The rows of text a block has in the history. */
export interface BlockText {
  /** Whether the first row is the status row: an empty row the status line is drawn on. */
  statusRow: boolean;
  /** The rows after the status row: the command lines, then the output (none while folded). */
  lines: SgrLine[];
  commandLineCount: number;
  /** Rows of output, shown or folded away. */
  outputLineCount: number;
}

const EMPTY_LINE: SgrLine = { runs: [], width: 0 };

function wrapAll(lines: SgrLine[], columns: number | undefined): SgrLine[] {
  return columns ? lines.flatMap((line) => wrapLine(line, columns)) : lines;
}

/**
 * The prompt line(s) and the typed command, as the shell echoed them. The
 * blanks at the end are kept: the prompt ends with a space, and the cursor
 * of an empty prompt stands after it.
 */
function commandLines(prompt: string, command: string, columns?: number): SgrLine[] {
  const lines = parseSgr(`${prompt}${command}`, { keepTrailingBlanks: true });
  return wrapAll(lines.length > 0 ? lines : [EMPTY_LINE], columns);
}

/** The rows of `block` in a pane `columns` wide (no wrapping when absent). */
export function commandBlockText(block: TerminalBlock, columns?: number): BlockText {
  const { recording } = block;
  const command = commandLines(recording.prompt ?? "", recording.command, columns);
  const output = wrapAll(parseSgr(recording.output), columns);

  return {
    statusRow: block.showStatusLine ?? true,
    lines: block.folded ? command : [...command, ...output],
    commandLineCount: command.length,
    outputLineCount: output.length,
  };
}

/** The rows of the prompt block. */
export function promptLines(prompt: TerminalPrompt, columns?: number): SgrLine[] {
  return commandLines(prompt.prompt ?? "", prompt.input ?? "", columns);
}

/** The state a block is drawn in. */
export function blockState(block: TerminalBlock): BlockState {
  return block.state ?? stateOf(block.recording);
}

/**
 * Whether the fold arrow of a block offers to fold it: a finished block
 * with output (`FoldAction::of_block`, crates/app/features/terminal/src/model.rs).
 */
export function isFoldable(block: TerminalBlock, text: BlockText): boolean {
  return blockState(block) !== "running" && text.outputLineCount > 0;
}

/** One row of text on screen. */
export interface PlacedRow {
  line: SgrLine;
  /** Top of the row, in pixels from the top of the pane. Above 0 it is cut. */
  top: number;
  /** Index of the row in its block: 0 is the status row of a block that has one. */
  index: number;
  isStatusRow: boolean;
}

/** A block with a row on screen (`BlockRect`). */
export interface PlacedBlock {
  /** Index in `blocks`, or -1 for the prompt block. */
  blockIndex: number;
  kind: "command" | "prompt";
  /** From the gap above its first row to the line under its last row, in pane pixels. */
  top: number;
  height: number;
  /** Whether the gap and the line under the last row are on screen: not at the bottom row. */
  hasGapBelow: boolean;
  rows: PlacedRow[];
  /** Where the status line lies (`BlockRect::status_line`), or null when it is not shown. */
  statusLine: { top: number; height: number } | null;
  /** Rows of text above the top edge of the pane (`text_lines_above`, with the rows the gaps push over it). */
  textLinesAbove: number;
  text: BlockText | null;
}

export interface PaneLayoutInput {
  blocks: TerminalBlock[];
  prompt?: TerminalPrompt | null;
  /** Rows of the grid. */
  rows: number;
  /** Pane height in pixels; `rows * CELL_HEIGHT` when absent. */
  height?: number;
  /** Columns of the grid; lines wrap at it. No wrapping when absent. */
  columns?: number;
  /** Lines the view is scrolled up from the bottom of the history (`display_offset`). */
  scrollLines?: number;
}

export interface PaneLayout {
  rows: number;
  height: number;
  blocks: PlacedBlock[];
  /** The block the sticky header shows, while its start is above the pane. */
  header: { blockIndex: number; linesAbove: number } | null;
  /** The scroll mark at the right edge, while the history does not fit. */
  scrollMark: { top: number; height: number } | null;
  /** The last row of the history and its width: where the cursor of the shell is. */
  end: { blockIndex: number; rowIndex: number; column: number } | null;
  /** Lines of history: all rows of all blocks. */
  totalLines: number;
  /** How far the view can scroll up, and how far it is. */
  maxOffset: number;
  offset: number;
}

interface HistoryLine {
  blockIndex: number;
  rowIndex: number;
  line: SgrLine;
  isStatusRow: boolean;
  isFirst: boolean;
  isLast: boolean;
}

/**
 * Lay out a pane. The content keeps to the bottom edge (the surface pads
 * empty rows above a short history, `bottom_padding` in
 * crates/surface/src/block/surface.rs), and the gaps between blocks push
 * the rows above them up, over the top edge. The step "past the top of the
 * history" (`is_past_the_top`) is not modeled.
 */
export function layoutPane(input: PaneLayoutInput): PaneLayout {
  const rows = Math.max(1, Math.floor(input.rows));
  const height = input.height ?? rows * CELL_HEIGHT;
  const texts = input.blocks.map((block) => commandBlockText(block, input.columns));

  const history: HistoryLine[] = [];
  texts.forEach((text, blockIndex) => {
    const all = text.statusRow ? [EMPTY_LINE, ...text.lines] : text.lines;
    all.forEach((line, rowIndex) => {
      history.push({
        blockIndex,
        rowIndex,
        line,
        isStatusRow: text.statusRow && rowIndex === 0,
        isFirst: rowIndex === 0,
        isLast: rowIndex === all.length - 1,
      });
    });
  });
  if (input.prompt) {
    const lines = promptLines(input.prompt, input.columns);
    lines.forEach((line, rowIndex) => {
      history.push({
        blockIndex: -1,
        rowIndex,
        line,
        isStatusRow: false,
        isFirst: rowIndex === 0,
        isLast: rowIndex === lines.length - 1,
      });
    });
  }

  const totalLines = Math.max(rows, history.length);
  const maxOffset = totalLines - rows;
  const offset = Math.min(Math.max(0, Math.floor(input.scrollLines ?? 0)), maxOffset);
  const start = history.length - rows - offset;

  // `RowLayout::of_view` and `row_tops_from_the_bottom`.
  const screen = Array.from({ length: rows }, (_, row) => history[start + row]);
  const startsBlock = screen.map((line, row) => Boolean(line?.isFirst) && row > 0);
  const endsBlock = screen.map((line, row) => Boolean(line?.isLast) && row < rows - 1);
  const rowTops = new Array<number>(rows).fill(0);
  let top = rows * CELL_HEIGHT;
  for (let row = rows - 1; row >= 0; row -= 1) {
    top -= CELL_HEIGHT;
    rowTops[row] = top;
    if (startsBlock[row]) top -= BLOCK_GAP;
    if (row > 0 && endsBlock[row - 1]) top -= BLOCK_GAP_BELOW;
  }
  const overTheTop = countWhile(rowTops, (rowTop) => rowTop < 0);
  const aboveThePane = countWhile(rowTops, (rowTop) => rowTop + CELL_HEIGHT <= 0);

  const placed: PlacedBlock[] = [];
  const blockKeys = [...new Set(screen.filter(Boolean).map((line) => line!.blockIndex))];
  for (const blockIndex of blockKeys) {
    const first = screen.findIndex((line) => line?.blockIndex === blockIndex);
    let last = first;
    while (last + 1 < rows && screen[last + 1]?.blockIndex === blockIndex) last += 1;

    const gapAbove = startsBlock[first] ? BLOCK_GAP : 0;
    const gapBelow = endsBlock[last] ? BLOCK_GAP_BELOW : 0;
    const blockTop = rowTops[first] - gapAbove;
    const blockBottom = rowTops[last] + CELL_HEIGHT + gapBelow;
    const firstLine = screen[first]!;
    const text = blockIndex >= 0 ? texts[blockIndex] : null;

    // The snapshot: the status line is visible when the block starts on
    // screen; the text lines above count from its first line of text.
    let isStatusLineVisible = firstLine.isStatusRow;
    const textStartRow = text?.statusRow ? 1 : 0;
    let textLinesAbove = Math.max(0, firstLine.rowIndex - textStartRow);

    // `blocks_in_pane`: rows the gaps push over the top edge.
    const end = last + 1;
    const above = Math.max(0, Math.min(aboveThePane, end) - first);
    const cut = Math.max(0, Math.min(overTheTop, end) - first);
    if (end - first <= above) continue;
    const showsStatusRow = rowTops[first] >= -CELL_HEIGHT / 2;
    if (cut > 0) {
      const cutStatus = isStatusLineVisible ? 1 : 0;
      isStatusLineVisible = isStatusLineVisible && showsStatusRow;
      textLinesAbove += cut - cutStatus;
    }

    const blockRows: PlacedRow[] = [];
    for (let row = first; row <= last; row += 1) {
      const line = screen[row]!;
      blockRows.push({ line: line.line, top: rowTops[row], index: line.rowIndex, isStatusRow: line.isStatusRow });
    }

    placed.push({
      blockIndex,
      kind: blockIndex >= 0 ? "command" : "prompt",
      top: blockTop,
      height: blockBottom - blockTop,
      hasGapBelow: gapBelow > 0,
      rows: blockRows,
      statusLine: isStatusLineVisible
        ? { top: Math.max(0, rowTops[first] - gapAbove), height: rowTops[first] + CELL_HEIGHT - Math.max(0, rowTops[first] - gapAbove) }
        : null,
      textLinesAbove,
      text,
    });
  }

  const topBlock = placed[0];
  const header =
    topBlock && topBlock.kind === "command" && topBlock.text?.statusRow && topBlock.statusLine === null
      ? { blockIndex: topBlock.blockIndex, linesAbove: topBlock.textLinesAbove }
      : null;

  // `scroll_mark_rect` and `mark_height`.
  let scrollMark: PaneLayout["scrollMark"] = null;
  if (maxOffset > 0) {
    const markHeight = Math.min(Math.max(height * (rows / totalLines), SCROLL_MARK_MIN_HEIGHT), height);
    const travel = height - markHeight;
    scrollMark = { top: (travel * (maxOffset - offset)) / maxOffset, height: markHeight };
  }

  const lastLine = history[history.length - 1];
  const endOfHistory = lastLine
    ? { blockIndex: lastLine.blockIndex, rowIndex: lastLine.rowIndex, column: lastLine.line.width }
    : null;

  return { rows, height, blocks: placed, header, scrollMark, end: endOfHistory, totalLines, maxOffset, offset };
}

function countWhile<T>(items: T[], predicate: (item: T) => boolean): number {
  let count = 0;
  while (count < items.length && predicate(items[count])) count += 1;
  return count;
}
