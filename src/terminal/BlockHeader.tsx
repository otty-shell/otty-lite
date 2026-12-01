import "./terminal.css";
import type { CSSProperties } from "react";
import { Label, OutcomeIcon, type BlockOutcome } from "./BlockOutcome";
import { ELLIPSIS, commandStart, fitHeader, monoTextWidth, uiTextWidth } from "./block-fit";
import { ArrowUpGlyph } from "./glyph";
import {
  BUTTON_ICON,
  HEADER_GAP,
  HEADER_HEIGHT,
  HEADER_PADDING_RIGHT,
  OUTCOME_ICON,
  SMALL_BUTTON,
  TEXT_INSET_X,
} from "./metrics";
import { GO_TO_START_TEXT } from "./recording";

/** Font size of `typography::SMALL` (`--type-small-size`). */
const SMALL_SIZE = 12;

export interface BlockHeaderProps {
  outcome: BlockOutcome;
  /** The command on one line. */
  command: string;
  /** Duration text, already written (`48.2 s`). */
  duration: string;
  /** `exit 101` of a failed command, before the duration. */
  exitCode?: string;
  /** How much of the block is above the pane, such as `412 lines above`. */
  linesAbove?: string;
  /** Whether the arrow-up button that goes to the start of the block is shown. Default true, as the app shows it. */
  goToStart?: boolean;
  /** The button is under the pointer: `text-strong` with the `surface-raised` background. */
  goToStartHovered?: boolean;
  /** Width of the bar, the width of the pane; decides which parts fit. */
  width?: number;
  /** Where the texts start: where the text of the terminal starts. */
  textInset?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * `BlockHeader` (crates/ui/kit/src/components/block_header.rs): the 30 px
 * sticky bar at the top of the pane while the start of a command block is
 * above it, on `surface-header` with the sticky shadow: the outcome icon,
 * the command in the terminal font and "N lines above" at the left; the exit
 * code, the duration and the 24 px arrow-up button (`glyph::arrow(true)` in
 * a Small IconButton) 8 px from the right edge. Nothing wraps: the parts
 * give way as `HeaderParts::fit` says, and the command, then "N lines
 * above" (both `EllipsisText`) end with "…" when they are cut.
 */
export function BlockHeader({
  outcome,
  command,
  duration,
  exitCode,
  linesAbove,
  goToStart = true,
  goToStartHovered = false,
  width = Number.POSITIVE_INFINITY,
  textInset = TEXT_INSET_X,
  className,
  style,
}: BlockHeaderProps) {
  const durationWidth = uiTextWidth(duration, SMALL_SIZE);
  const widths = {
    icon: outcome === "unknown" ? undefined : OUTCOME_ICON,
    commandStart: monoTextWidth(commandStart(command)),
    commandCut: monoTextWidth(ELLIPSIS),
    linesAbove: linesAbove === undefined ? undefined : uiTextWidth(linesAbove, SMALL_SIZE),
    outcome: exitCode === undefined ? durationWidth : uiTextWidth(exitCode, SMALL_SIZE) + HEADER_GAP + durationWidth,
    button: goToStart ? SMALL_BUTTON : undefined,
    gap: HEADER_GAP,
  };
  const parts = fitHeader(width - textInset - HEADER_PADDING_RIGHT, widths);
  const hasStart = outcome !== "unknown" || parts.command || (linesAbove !== undefined && parts.linesAbove);
  const hasEnd = parts.outcome || parts.button;

  return (
    <div
      className={["otl-term-block-header", className].filter(Boolean).join(" ")}
      style={{ height: HEADER_HEIGHT, paddingLeft: textInset, paddingRight: HEADER_PADDING_RIGHT, ...style }}
      data-outcome={outcome}
    >
      <span className="otl-term-block-header-start" style={{ gap: HEADER_GAP }}>
        <OutcomeIcon outcome={outcome} />
        {parts.command ? <span className="otl-term-block-header-command">{command}</span> : null}
        {linesAbove !== undefined && parts.linesAbove ? (
          <span className="otl-term-label otl-term-label-muted otl-term-block-header-lines-above">{linesAbove}</span>
        ) : null}
      </span>
      {hasEnd ? (
        <span className="otl-term-block-header-end" style={{ gap: HEADER_GAP, marginLeft: hasStart ? HEADER_GAP : 0 }}>
          {parts.outcome && exitCode !== undefined ? <Label tone="error">{exitCode}</Label> : null}
          {parts.outcome ? <Label tone="muted">{duration}</Label> : null}
          {parts.button ? (
            <span
              className="otl-term-icon-button"
              data-hovered={goToStartHovered ? "true" : undefined}
              role="img"
              aria-label={GO_TO_START_TEXT}
              style={{ width: SMALL_BUTTON, height: SMALL_BUTTON }}
            >
              <ArrowUpGlyph size={BUTTON_ICON} />
            </span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}
