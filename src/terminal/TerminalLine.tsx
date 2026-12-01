import type { CSSProperties, ReactNode } from "react";
import { CELL_HEIGHT, CELL_WIDTH, TEXT_INSET_X } from "./metrics";
import { charWidth, runCss, type SgrLine, type SgrStyle } from "./sgr.mjs";

/** Where the cursor of the shell is on a line: its column. */
export interface LineCursor {
  column: number;
}

export interface TerminalLineProps {
  line: SgrLine;
  /** Top of the row, in pixels from the top of what holds it. */
  top: number;
  /** What to draw: the cell backgrounds and the cursor under the block stripe and line, or the text over them. */
  layer: "background" | "text";
  cursor?: LineCursor | null;
}

interface Piece {
  text: string;
  column: number;
  width: number;
  style: SgrStyle;
  /** A piece of one character that is not joined with the next. */
  isolated: boolean;
}

/**
 * Cut the runs of a line into pieces drawn each at its own column: runs of
 * one-column characters, and every other character alone, like the
 * grid-isolated runs of `text/runs.rs`. The cursor column is a piece of its
 * own, since its text takes the background color.
 */
function pieces(line: SgrLine, cursorColumn: number | undefined): Piece[] {
  const result: Piece[] = [];
  for (const run of line.runs) {
    let column = run.column;
    let current: Piece | null = null;
    for (const ch of run.text) {
      const codePoint = ch.codePointAt(0) ?? 0;
      const width = charWidth(codePoint);
      if (width === 0) {
        if (current) current.text += ch;
        continue;
      }
      const isolated = codePoint > 0x7e || width !== 1 || column === cursorColumn;
      if (!isolated && current && !current.isolated) {
        current.text += ch;
        current.width += 1;
      } else {
        current = { text: ch, column, width, style: run.style, isolated };
        result.push(current);
      }
      column += width;
    }
  }
  return result;
}

/** Background, text color and font of a piece. */
function pieceStyle(piece: Piece, isUnderCursor: boolean): { background?: string; text: CSSProperties } {
  const css = runCss(piece.style);
  return {
    background: css.background,
    text: {
      color: isUnderCursor ? (css.background ?? "var(--ansi-background)") : css.color,
      fontWeight: css.fontWeight,
      fontStyle: css.fontStyle,
    },
  };
}

/**
 * One row of terminal text on the 7 x 16 px grid, 16 px in from the left
 * edge: the cell backgrounds (default backgrounds are not painted, so a
 * block background shows), the block cursor (a filled cell in the color of
 * its cell's foreground, with the text on it in the background color, as
 * `TerminalView::draw` in crates/ui/terminal/src/view.rs does) and the text.
 */
export function TerminalLine({ line, top, layer, cursor }: TerminalLineProps) {
  const cursorColumn = cursor?.column;
  const all = pieces(line, cursorColumn);
  const children: ReactNode[] = [];

  if (layer === "background") {
    for (const piece of all) {
      const { background } = pieceStyle(piece, false);
      if (background === undefined) continue;
      children.push(
        <span
          key={`bg-${piece.column}`}
          className="otl-term-cell-bg"
          style={{ left: piece.column * CELL_WIDTH, width: piece.width * CELL_WIDTH, background }}
        />,
      );
    }
    if (cursorColumn !== undefined) {
      const under = all.find((piece) => piece.column === cursorColumn);
      const color = under?.style.fg ?? "var(--ansi-foreground)";
      children.push(
        <span
          key="cursor"
          className="otl-term-cursor"
          style={{ left: cursorColumn * CELL_WIDTH, width: (under?.width ?? 1) * CELL_WIDTH, background: color }}
        />,
      );
    }
  } else {
    for (const piece of all) {
      if (piece.text.trim() === "" && piece.column !== cursorColumn) continue;
      const { text } = pieceStyle(piece, piece.column === cursorColumn);
      children.push(
        <span key={`fg-${piece.column}`} className="otl-term-text" style={{ left: piece.column * CELL_WIDTH, ...text }}>
          {piece.text}
        </span>,
      );
    }
  }

  if (children.length === 0) return null;

  return (
    <div className={`otl-term-row otl-term-row-${layer}`} style={{ top, left: TEXT_INSET_X, height: CELL_HEIGHT }}>
      {children}
    </div>
  );
}
