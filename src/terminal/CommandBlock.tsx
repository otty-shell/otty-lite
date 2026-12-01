import "./terminal.css";
import type { CSSProperties, ReactNode } from "react";
import { BlockStatusLine } from "./BlockStatusLine";
import {
  blockState,
  commandBlockText,
  isFoldable,
  type BlockText,
  type PlacedBlock,
  type PlacedRow,
  type TerminalBlock,
} from "./layout";
import {
  BLOCK_GAP,
  BLOCK_GAP_BELOW,
  BLOCK_LINE_HEIGHT,
  CELL_HEIGHT,
  FAILED_STRIPE_WIDTH,
} from "./metrics";
import { durationText, exitCodeText, linesHiddenText, RUNNING_TEXT } from "./recording";
import { TerminalLine, type LineCursor } from "./TerminalLine";

/** Which background a block shows (`BlockBackground`, crates/ui/terminal/src/block_paint.rs). */
export type BlockBackground = "selected" | "hovered" | "failed" | null;

/** Where the cursor of the shell is in a block: the index of its row (0 is the status row) and the column. */
export interface BlockCursor {
  rowIndex: number;
  column: number;
}

interface BlockFrameProps {
  kind: "command" | "prompt";
  top: number;
  height: number;
  rows: PlacedRow[];
  background: BlockBackground;
  hasFailedStripe: boolean;
  hasLine: boolean;
  cursor?: BlockCursor | null;
  /** Layers over the block: the status line. */
  children?: ReactNode;
  standalone: boolean;
  dataState?: string;
  /** Index of the command block in its pane, kept as `data-block-index` so a Scene can point at it. */
  blockIndex?: number;
}

/**
 * What `TerminalView::draw` paints for one block, in its order: the block
 * background under the cells, the cell backgrounds and the cursor, the
 * failed stripe and the line under the block over them, then the text.
 */
export function BlockFrame({
  kind,
  top,
  height,
  rows,
  background,
  hasFailedStripe,
  hasLine,
  cursor,
  children,
  standalone,
  dataState,
  blockIndex,
}: BlockFrameProps) {
  const style: CSSProperties = standalone ? { height } : { top, height };
  const rowCursor = (row: PlacedRow): LineCursor | null =>
    cursor && cursor.rowIndex === row.index ? { column: cursor.column } : null;

  return (
    <div
      className={`otl-term-block otl-term-block-${kind}${standalone ? " otl-term-block-standalone" : ""}`}
      style={style}
      data-state={dataState}
      data-background={background ?? undefined}
      data-block-index={blockIndex}
    >
      {background ? <div className={`otl-term-block-bg otl-term-block-bg-${background}`} /> : null}
      {rows.map((row) => (
        <TerminalLine key={`b${row.index}`} line={row.line} top={row.top - top} layer="background" cursor={rowCursor(row)} />
      ))}
      {hasFailedStripe ? <div className="otl-term-failed-stripe" style={{ width: FAILED_STRIPE_WIDTH }} /> : null}
      {hasLine ? <div className="otl-term-block-line" style={{ height: BLOCK_LINE_HEIGHT }} /> : null}
      {rows.map((row) => (
        <TerminalLine key={`t${row.index}`} line={row.line} top={row.top - top} layer="text" cursor={rowCursor(row)} />
      ))}
      {children}
    </div>
  );
}

/** The whole block on its own: the gap above, every row, the gap and the line below. */
function standalonePlacement(text: BlockText): PlacedBlock {
  const all = text.statusRow ? [{ runs: [], width: 0 }, ...text.lines] : text.lines;
  return {
    blockIndex: 0,
    kind: "command",
    top: 0,
    height: BLOCK_GAP + all.length * CELL_HEIGHT + BLOCK_GAP_BELOW,
    hasGapBelow: true,
    rows: all.map((line, index) => ({
      line,
      top: BLOCK_GAP + index * CELL_HEIGHT,
      index,
      isStatusRow: text.statusRow && index === 0,
    })),
    statusLine: text.statusRow ? { top: 0, height: BLOCK_GAP + CELL_HEIGHT } : null,
    textLinesAbove: 0,
    text,
  };
}

export interface CommandBlockProps extends TerminalBlock {
  /** Columns of the pane; lines wrap at it. */
  columns?: number;
  /** Width of the pane in pixels, for what the status line fits. */
  width?: number;
  /** Where the pane put the block (from `layoutPane`). Without it the block is drawn whole, in the flow. */
  placement?: PlacedBlock;
  /** The cursor of the shell, when it is in this block (the output of a running command). */
  cursor?: BlockCursor | null;
}

/**
 * A command block as the terminal draws it (`block_paints` in
 * crates/ui/terminal/src/block_paint.rs): its status line on the gap above
 * the command (the app's `block_status` layer), the background of one state
 * (selected, else hovered, else failed), the stripe at the left edge of a
 * failed block, and the line in the gap under it.
 */
export function CommandBlock(props: CommandBlockProps) {
  const { recording, hovered = false, selected = false, folded = false, columns, width, placement, cursor } = props;
  const state = blockState(props);
  const placed = placement ?? standalonePlacement(commandBlockText(props, columns));
  const text = placed.text ?? commandBlockText(props, columns);
  const isFailed = state === "failed";
  const background: BlockBackground = selected ? "selected" : hovered ? "hovered" : isFailed ? "failed" : null;
  const duration = props.duration ?? durationText(state, recording.durationMs);
  const word = state === "failed" ? exitCodeText(recording.exit ?? 1) : state === "running" ? RUNNING_TEXT : undefined;
  // `BlockFold::of_block`: a folded block always shows its arrow, a block
  // that can be folded only under the pointer.
  const foldArrow = folded ? { isFolded: true } : hovered && isFoldable(props, text) ? { isFolded: false } : null;

  return (
    <BlockFrame
      kind="command"
      top={placed.top}
      height={placed.height}
      rows={placed.rows}
      background={background}
      hasFailedStripe={isFailed}
      hasLine={placed.hasGapBelow}
      cursor={cursor}
      standalone={placement === undefined}
      dataState={state}
      blockIndex={placement?.blockIndex}
    >
      {placed.statusLine ? (
        <BlockStatusLine
          outcome={state}
          duration={duration}
          word={word}
          hiddenLines={folded ? linesHiddenText(text.outputLineCount) : undefined}
          foldArrow={foldArrow}
          lineHeight={placed.statusLine.height}
          width={width}
          style={{ top: placed.statusLine.top - placed.top }}
        />
      ) : null}
    </BlockFrame>
  );
}
