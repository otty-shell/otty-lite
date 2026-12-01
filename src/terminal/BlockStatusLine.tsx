import "./terminal.css";
import type { CSSProperties } from "react";
import { Label, OutcomeIcon, type BlockOutcome } from "./BlockOutcome";
import { fitStatusLine, uiTextWidth } from "./block-fit";
import { CaretGlyph } from "./glyph";
import {
  ARROW_X,
  BADGE_GAP,
  OUTCOME_ICON,
  STATUS_GAP,
  TAG_PADDING_X,
  TEXT_INSET_X,
  TINY_BUTTON,
  TINY_ICON,
  tagHeight,
} from "./metrics";
import { COLLAPSE_TEXT, EXPAND_TEXT } from "./recording";

/** Font sizes of `typography::SMALL` and `typography::CAPTION` (tokens `--type-small-size`, `--type-caption-size`). */
const SMALL_SIZE = 12;
const CAPTION_SIZE = 11.5;
/** `typography::TERM.line_height()`: the height of the line when the caller sets none (`BlockStatusLine::new`). */
const TERM_LINE_HEIGHT = 20;

export interface BlockStatusLineProps {
  outcome: BlockOutcome;
  /** Duration text, already written (`0.2 s`, `1 m 12 s`). */
  duration: string;
  /** `exit 101` of a failed command, `running` of a running one. */
  word?: string;
  /** The tag of a folded block, such as `20 lines hidden`. */
  hiddenLines?: string;
  /**
   * The fold arrow: the kit caret in a Tiny IconButton without a background,
   * right while folded, down while open; text-muted, text-strong while
   * `hovered`. None hides it.
   */
  foldArrow?: { isFolded: boolean; hovered?: boolean } | null;
  /**
   * Height of the line. Default 20 px, the line of the terminal font, as in
   * Rust; the terminal gives it the gap above the block and the status row,
   * 22 px with 16 px rows.
   */
  lineHeight?: number;
  /** Width of the line, from edge to edge of the pane; decides which parts fit. */
  width?: number;
  /** Where the status starts: where the text of the terminal starts. */
  textInset?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * `BlockStatusLine` (crates/ui/kit/src/components/block_status_line.rs):
 * the outcome icon, the word, the duration and the "N lines hidden" tag on
 * the empty line above the command of a block, with the fold arrow in the
 * left inset. Every part stands in the middle of the line; in a narrow line
 * the tag is left out first, then the duration.
 */
export function BlockStatusLine({
  outcome,
  duration,
  word,
  hiddenLines,
  foldArrow,
  lineHeight = TERM_LINE_HEIGHT,
  width = Number.POSITIVE_INFINITY,
  textInset = TEXT_INSET_X,
  className,
  style,
}: BlockStatusLineProps) {
  const parts = fitStatusLine(width - 2 * textInset, {
    icon: outcome === "unknown" ? undefined : OUTCOME_ICON,
    word: word === undefined ? undefined : uiTextWidth(word, SMALL_SIZE),
    duration: uiTextWidth(duration, SMALL_SIZE),
    badge: hiddenLines === undefined ? undefined : uiTextWidth(hiddenLines, CAPTION_SIZE) + 2 * TAG_PADDING_X,
    gap: STATUS_GAP,
    badgeGap: BADGE_GAP,
  });

  return (
    <div
      className={["otl-term-status-line", className].filter(Boolean).join(" ")}
      style={{ height: lineHeight, ...style }}
      data-outcome={outcome}
    >
      <span className="otl-term-status-inset" style={{ width: textInset }}>
        {foldArrow ? (
          <span
            className="otl-term-fold-arrow"
            data-hovered={foldArrow.hovered ? "true" : undefined}
            role="img"
            aria-label={foldArrow.isFolded ? EXPAND_TEXT : COLLAPSE_TEXT}
            style={{ marginLeft: ARROW_X, width: TINY_BUTTON, height: TINY_BUTTON }}
          >
            <CaretGlyph isOpen={!foldArrow.isFolded} size={TINY_ICON} />
          </span>
        ) : null}
      </span>
      <span className="otl-term-status" style={{ gap: STATUS_GAP }}>
        <OutcomeIcon outcome={outcome} />
        {word !== undefined && parts.word ? (
          <Label tone={outcome === "failed" ? "error" : "body"}>{word}</Label>
        ) : null}
        {parts.duration ? <Label tone="muted">{duration}</Label> : null}
      </span>
      {hiddenLines !== undefined && parts.badge ? (
        <span
          className="otl-term-tag"
          style={{ marginLeft: BADGE_GAP, height: tagHeight(lineHeight), lineHeight: `${tagHeight(lineHeight)}px`, padding: `0 ${TAG_PADDING_X}px` }}
        >
          {hiddenLines}
        </span>
      ) : null}
    </div>
  );
}
