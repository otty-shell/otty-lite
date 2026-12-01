import { Kbd } from "./Kbd";
import { cx } from "./cx";
import "./kit.css";

/** `ButtonKind` (button.rs). */
export type ButtonKind = "primary" | "secondary" | "ghost" | "danger";
/** `ButtonSize`: form 34px (`control-lg`), small 28px (`control-md`). */
export type ButtonSize = "form" | "small";

export interface ButtonProps {
  label: string;
  /** Default "secondary", as `Button::new`. */
  kind?: ButtonKind;
  /** Default "form". */
  size?: ButtonSize;
  /** Key hint inside the button, e.g. "Ctrl S". */
  shortcut?: string;
  /** Pointer over the button. */
  hovered?: boolean;
  /** No press message: background and label fade. */
  disabled?: boolean;
}

/**
 * `Button` (button.rs): text button, radius-sm; form 34px with 13px label
 * and padding 0 14, small 28px with 12.5px label and padding 0 10; primary
 * label semibold; label and key hint 6px apart.
 */
export function Button({ label, kind = "secondary", size = "form", shortcut, hovered = false, disabled = false }: ButtonProps) {
  return (
    <span
      className={cx(
        "otl-button",
        `otl-button--${kind}`,
        `otl-button--${size}`,
        hovered && !disabled && "is-hovered",
        disabled && "is-disabled",
      )}
      role="button"
      aria-disabled={disabled || undefined}
    >
      <span className="otl-button__label">{label}</span>
      {shortcut ? <Kbd label={shortcut} /> : null}
    </span>
  );
}
