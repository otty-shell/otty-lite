import { ProgressBar } from "./ProgressBar";
import "./kit.css";

export interface ProgressLineProps {
  /** e.g. "Pulling nginx:1.27". */
  label: string;
  /** Done, 0 to 1. */
  fraction: number;
  /** After the bar, e.g. "15.0 MB of 47.0 MB". */
  amount?: string;
}

/**
 * `progress_line` (progress_line.rs): the label in small muted text, a
 * 160 x 4 ProgressBar and the amount in small muted mono, SPACE_3 (8)
 * apart; the line goes on to the next one, SPACE_1 (4) under it, when it
 * does not fit.
 */
export function ProgressLine({ label, fraction, amount }: ProgressLineProps) {
  return (
    <div className="otl-progress-line">
      <span className="otl-progress-line__text">{label}</span>
      <ProgressBar fraction={fraction} />
      {amount ? <span className="otl-progress-line__text is-mono">{amount}</span> : null}
    </div>
  );
}
