import type { CSSProperties } from "react";
import "./terminal.css";
import { BlockHeader } from "./BlockHeader";
import { CommandBlock, type BlockCursor } from "./CommandBlock";
import { blockState, layoutPane, type TerminalBlock, type TerminalPrompt } from "./layout";
import { CELL_HEIGHT, CELL_WIDTH, TEXT_INSET_X } from "./metrics";
import { Prompt } from "./Prompt";
import { commandOnOneLine, durationText, exitCodeText, linesAboveText } from "./recording";
import { ScrollMark } from "./ScrollMark";

/** Where the cursor of the shell is: in the prompt block or a command block (`block` index), on a row and a column. */
export interface TerminalCursor {
  /** Index of the command block, or "prompt". */
  block: number | "prompt";
  /** Row in the block; 0 is the status row of a command block. */
  row: number;
  column: number;
}

export interface TerminalPaneProps {
  /** Command blocks, oldest first. */
  blocks: TerminalBlock[];
  /** The live prompt under the blocks. None while a command holds the terminal. */
  prompt?: TerminalPrompt | null;
  /** Rows of the grid. Default 24. */
  rows?: number;
  /** Pane height in pixels; `rows * 16` when absent. With it, `rows` is what fits. */
  height?: number;
  /** Columns of the grid; lines wrap at it and the pane is `columns * 7 + 32` px wide. Without it the pane fills its parent and nothing wraps. */
  columns?: number;
  /** Lines the view is scrolled up from the bottom of the history, so a Scene can scroll. Default 0: the last rows. */
  scrollLines?: number;
  /** The cursor: true (default) at the end of the history, false hidden, or a place. */
  cursor?: boolean | TerminalCursor;
  /** Whether the pane has the keyboard. The widget draws the same either way; it is kept as `data-focused` for a Scene. */
  focused?: boolean;
  /** The scroll mark is under the pointer or dragged. */
  scrollMarkActive?: boolean;
  /** The go-to-start button of the sticky header is under the pointer. */
  headerButtonHovered?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * The terminal widget of a pane (`TerminalView`, crates/ui/terminal/src/view.rs)
 * with the layers the app puts over it: the status lines of the blocks and
 * the sticky `BlockHeader`. The text starts 16 px in from the left and the
 * right edge; backgrounds and lines reach the edges.
 */
export function TerminalPane({
  blocks,
  prompt = null,
  rows: rowCount = 24,
  height,
  columns,
  scrollLines = 0,
  cursor = true,
  focused = false,
  scrollMarkActive = false,
  headerButtonHovered = false,
  className,
  style,
}: TerminalPaneProps) {
  const rows = height === undefined ? rowCount : Math.max(1, Math.floor(height / CELL_HEIGHT));
  const layout = layoutPane({ blocks, prompt, rows, height, columns, scrollLines });
  const width = columns === undefined ? undefined : columns * CELL_WIDTH + 2 * TEXT_INSET_X;

  const cursorAt = (blockIndex: number): BlockCursor | null => {
    if (cursor === false) return null;
    if (cursor === true) {
      return layout.end && layout.end.blockIndex === blockIndex
        ? { rowIndex: layout.end.rowIndex, column: layout.end.column }
        : null;
    }
    const target = cursor.block === "prompt" ? -1 : cursor.block;
    return target === blockIndex ? { rowIndex: cursor.row, column: cursor.column } : null;
  };

  const headerBlock = layout.header ? blocks[layout.header.blockIndex] : undefined;
  const headerState = headerBlock ? blockState(headerBlock) : undefined;

  return (
    <div
      className={["otl-term-pane", className].filter(Boolean).join(" ")}
      style={{ height: layout.height, width, ...style }}
      data-focused={focused ? "true" : "false"}
      data-rows={layout.rows}
    >
      {layout.blocks.map((placed) => {
        if (placed.kind === "prompt") {
          const promptCursor = cursorAt(-1);
          return (
            <Prompt
              key="prompt"
              {...(prompt ?? {})}
              columns={columns}
              placement={placed}
              cursor={promptCursor !== null}
              cursorColumn={promptCursor?.column}
            />
          );
        }
        const block = blocks[placed.blockIndex];
        return (
          <CommandBlock
            key={`block-${placed.blockIndex}`}
            {...block}
            columns={columns}
            width={width}
            placement={placed}
            cursor={cursorAt(placed.blockIndex)}
          />
        );
      })}
      {layout.scrollMark ? <ScrollMark {...layout.scrollMark} active={scrollMarkActive} /> : null}
      {headerBlock && headerState && layout.header ? (
        <BlockHeader
          className="otl-term-sticky"
          outcome={headerState}
          command={commandOnOneLine(headerBlock.recording.command)}
          duration={headerBlock.duration ?? durationText(headerState, headerBlock.recording.durationMs)}
          exitCode={headerState === "failed" ? exitCodeText(headerBlock.recording.exit ?? 1) : undefined}
          linesAbove={layout.header.linesAbove > 0 ? linesAboveText(layout.header.linesAbove) : undefined}
          goToStartHovered={headerButtonHovered}
          width={width}
        />
      ) : null}
    </div>
  );
}
