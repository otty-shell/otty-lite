import { cx } from "./cx";
import "./kit.css";

export interface SwitchProps {
  /** On: accent track, on-accent knob at the right; off: surface-hover track, text-muted knob at the left. */
  on: boolean;
  /** Says what is on; one line, ends with "…" when the room runs out. */
  label?: string;
}

/**
 * `Switch` (switch.rs): a 34x20 track (radius 10) with a 14px knob 3px from
 * its edge, and the body label 8px after it.
 */
export function Switch({ on, label }: SwitchProps) {
  return (
    <span className={cx("otl-switch", on && "is-on")} role="switch" aria-checked={on}>
      <span className="otl-switch__track">
        <span className="otl-switch__knob" />
      </span>
      {label ? <span className="otl-switch__label">{label}</span> : null}
    </span>
  );
}
