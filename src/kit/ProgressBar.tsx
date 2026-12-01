import { cx } from "./cx";
import "./kit.css";

export interface ProgressBarProps {
  /** Done, 0 to 1; values outside are clamped, NaN is empty. */
  fraction: number;
  /** Width in px; `DEFAULT_WIDTH` 160 unless `fillWidth`. */
  width?: number;
  /** As wide as its parent, such as a column of a dashboard (`fill_width`). */
  fillWidth?: boolean;
  /** The fill in text-muted instead of accent: a number that is no longer current. */
  muted?: boolean;
}

/**
 * `ProgressBar` (progress_bar.rs): a 4px (`HEIGHT`) bar, an accent fill
 * (text-muted while muted) on a track of text-muted at `TRACK_ALPHA` (0.28),
 * so it shows on the canvas, a card and a dialog alike; radius 2 (`RADIUS`).
 * `DEFAULT_WIDTH` (160) wide unless set or as wide as its parent.
 */
export function ProgressBar({ fraction, width = 160, fillWidth = false, muted = false }: ProgressBarProps) {
  const done = Number.isNaN(fraction) ? 0 : Math.min(1, Math.max(0, fraction));
  return (
    <span
      className={cx("otl-progress-bar", fillWidth && "is-fill-width", muted && "is-muted")}
      style={fillWidth ? undefined : { width }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(done * 100)}
    >
      <span className="otl-progress-bar__fill" style={{ width: `${done * 100}%` }} />
    </span>
  );
}
