import { Tooltip } from "./Tooltip";
import { cx } from "./cx";
import "./kit.css";

/**
 * `StatusTone` (status_badge.rs): ok status-ok (running), warn status-warn
 * (paused, restarting), error status-error (failed, dead), neutral
 * text-muted (created, exited 0); the dot takes the color of the word.
 */
export type StatusTone = "ok" | "warn" | "error" | "neutral";

export interface StatusBadgeProps {
  /** The state word, e.g. "Running", "Exited (1)", "Up 14 hours". */
  label: string;
  tone: StatusTone;
  /** A label wider than the room goes on the next line (inspector) instead of being cut (table cell). */
  wrapping?: boolean;
  /** Tooltip text, e.g. why a state failed. */
  tooltip?: string;
  /** Shows the tooltip under the badge. */
  tooltipOpen?: boolean;
}

/** `StatusBadge` (status_badge.rs): a 7px dot and a 12.5px word 7px apart, both in the tone. */
export function StatusBadge({ label, tone, wrapping = false, tooltip, tooltipOpen = false }: StatusBadgeProps) {
  const badge = (
    <span className={cx("otl-status-badge", `otl-status-tone--${tone}`, wrapping && "is-wrapping")}>
      <span className="otl-status-badge__dot" aria-hidden />
      <span className="otl-status-badge__label">{label}</span>
    </span>
  );

  if (!tooltip) return badge;
  return (
    <Tooltip label={tooltip} open={tooltipOpen}>
      {badge}
    </Tooltip>
  );
}
