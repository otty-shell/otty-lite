import { Glyph } from "./Glyph";
import { cx } from "./cx";
import "./kit.css";

/** `TURN` (spinner.rs): one full turn of the spinner. */
export const SPINNER_TURN_MS = 900;

export interface SpinnerProps {
  /** Side of the square the spinner takes, in pixels (`Spinner::size`, default 32). */
  size?: number;
  className?: string;
}

/**
 * `Spinner` (spinner.rs): the kit ring with a gap (`glyph::ring`) in
 * text-muted, one full turn every `TURN` (900 ms). The first frame is the
 * unturned ring; CSS turns it.
 */
export function Spinner({ size = 32, className }: SpinnerProps) {
  return (
    <span
      className={cx("otl-spinner", className)}
      style={{ width: size, height: size, animationDuration: `${SPINNER_TURN_MS}ms` }}
      role="img"
      aria-label="running"
    >
      <Glyph name="ring" size={size} />
    </span>
  );
}
