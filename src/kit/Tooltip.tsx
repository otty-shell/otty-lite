import { Fragment, type ReactNode } from "react";
import { Divider } from "./Divider";
import { cx } from "./cx";
import "./kit.css";

/** A row of a tooltip: a name at the left and its number at the right. */
export type TooltipRow = readonly [name: string, number: string];

/**
 * What a tooltip says (`TooltipText` in tooltip.rs): one line, or lines of
 * text and then groups of rows, each row a name and its number, such as the
 * kinds of tokens a total is made of. An empty group adds nothing.
 */
export type TooltipText = string | { lines?: readonly string[]; groups?: readonly (readonly TooltipRow[])[] };

export interface TooltipProps {
  /** The content the hint belongs to: an icon button, a cut text, a bar of a chart. */
  children: ReactNode;
  /** What the bubble says, e.g. "Settings (Ctrl ,)". */
  label: TooltipText;
  /** Draws the bubble, as iced does while the pointer rests on the content. */
  open?: boolean;
  /** "bottom" (`tooltip`, the default) or "top" (`tooltip_above`, for content near the bottom of its place). */
  placement?: "bottom" | "top";
}

/**
 * `tooltip` (tooltip.rs): the kit's tooltip bubble, the one every control of
 * the kit shows. Small text (12/16) in text-body on surface-overlay, padding
 * 4 8 (SPACE_1, SPACE_3), radius-xs, shadow-popover, SPACE_1 (4) below the
 * content (above with `placement="top"`); no wider than TOOLTIP_MAX_WIDTH
 * (360), a longer line wraps. Lines SPACE_1 apart; each group of rows after
 * a 1px rule in text-faint, names at the left edge, numbers at the right.
 */
export function Tooltip({ children, label, open = false, placement = "bottom" }: TooltipProps) {
  return (
    <span className="otl-tooltip-anchor">
      {children}
      {open ? <TooltipBubble label={label} className={placement === "top" ? "otl-tooltip--above" : undefined} /> : null}
    </span>
  );
}

export interface TooltipBubbleProps {
  label: TooltipText;
  /** Places the bubble, e.g. above a widget's own hover area (`tooltip_above`). */
  className?: string;
}

/** The bubble of a Tooltip on its own, for a widget that places it itself, such as a DayBars bar. */
export function TooltipBubble({ label, className }: TooltipBubbleProps) {
  const text = typeof label === "string" ? { lines: [label] } : label;
  const lines = text.lines ?? [];
  const groups = (text.groups ?? []).filter((rows) => rows.length > 0);

  return (
    <span className={cx("otl-tooltip", className)} role="tooltip">
      {lines.map((line, index) => (
        <span className="otl-tooltip__line" key={`line ${index}`}>
          {line}
        </span>
      ))}
      {groups.map((rows, index) => (
        <Fragment key={`group ${index}`}>
          {index > 0 || lines.length > 0 ? <Divider color="var(--text-faint)" /> : null}
          <span className="otl-tooltip__rows">
            {rows.map(([name, number], row) => (
              <Fragment key={row}>
                <span>{name}</span>
                <span className="otl-tooltip__number">{number}</span>
              </Fragment>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
