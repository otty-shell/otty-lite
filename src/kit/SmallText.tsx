import type { ReactNode } from "react";
import { cx } from "./cx";
import { fontStyle, type KitFont } from "./font";
import "./kit.css";

export interface SmallTextProps {
  children: ReactNode;
  /** CSS color, such as `var(--text-muted)` for a hint or `var(--status-error)` for an error. Inherited without it. */
  color?: string;
  /** The font; `small_text` draws `UI`, and the caller can still set another. */
  font?: KitFont;
  /** For the width or the wrapping, which the caller of a plain iced text still sets. */
  className?: string;
}

/**
 * `small_text` (small_text.rs): a line of the `small` text style (12/16) in
 * the UI font, such as a hint under a field, a note in an empty list or the
 * subtitle of a form. It wraps like a plain iced text.
 */
export function SmallText({ children, color, font = "ui", className }: SmallTextProps) {
  return (
    <span className={cx("otl-small-text", className)} style={{ ...fontStyle(font), color }}>
      {children}
    </span>
  );
}
