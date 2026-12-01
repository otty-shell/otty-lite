import "./terminal.css";
import { BlockFrame } from "./CommandBlock";
import { promptLines, type PlacedBlock, type TerminalPrompt } from "./layout";
import { BLOCK_GAP, CELL_HEIGHT } from "./metrics";

export interface PromptProps extends TerminalPrompt {
  /** Whether the cursor shows after the typed input. Default true. */
  cursor?: boolean;
  /** Column of the cursor on the last line; after the input when absent. */
  cursorColumn?: number;
  /** Columns of the pane; lines wrap at it. */
  columns?: number;
  /** Where the pane put the prompt block (from `layoutPane`). Without it the prompt is drawn in the flow. */
  placement?: PlacedBlock;
}

/**
 * The prompt block of the shell: the prompt and what is typed after it,
 * with the cursor. It gets no background, no stripe and no status line
 * (`block_paints`); at the bottom row it has no gap and no line under it.
 */
export function Prompt({ prompt, input, cursor = true, cursorColumn, columns, placement }: PromptProps) {
  const lines = promptLines({ prompt, input }, columns);
  const placed: PlacedBlock = placement ?? {
    blockIndex: -1,
    kind: "prompt",
    top: 0,
    height: BLOCK_GAP + lines.length * CELL_HEIGHT,
    hasGapBelow: false,
    rows: lines.map((line, index) => ({ line, top: BLOCK_GAP + index * CELL_HEIGHT, index, isStatusRow: false })),
    statusLine: null,
    textLinesAbove: 0,
    text: null,
  };
  const lastIndex = lines.length - 1;

  return (
    <BlockFrame
      kind="prompt"
      top={placed.top}
      height={placed.height}
      rows={placed.rows}
      background={null}
      hasFailedStripe={false}
      hasLine={placed.hasGapBelow}
      cursor={cursor ? { rowIndex: lastIndex, column: cursorColumn ?? lines[lastIndex].width } : null}
      standalone={placement === undefined}
    />
  );
}
