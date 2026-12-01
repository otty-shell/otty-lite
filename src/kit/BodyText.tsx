import type { ReactNode } from "react";
import { cx } from "./cx";
import { fontStyle, type KitFont } from "./font";
import "./kit.css";

export interface BodyTextProps {
  children: ReactNode;
  /** CSS color, such as `var(--text-muted)` for a note. Inherited without it. */
  color?: string;
  /** The font; `body_text` draws `UI`, and the caller can still set another, such as "ui-medium" for a name. */
  font?: KitFont;
  /** For the width or the wrapping, which the caller of a plain iced text still sets. */
  className?: string;
}

/**
 * `body_text` (body_text.rs): a line of the `body` text style (13/20) in the
 * UI font, such as the name of a figure or a note under a spinner. It wraps
 * like a plain iced text.
 */
export function BodyText({ children, color, font = "ui", className }: BodyTextProps) {
  return (
    <span className={cx("otl-body-text", className)} style={{ ...fontStyle(font), color }}>
      {children}
    </span>
  );
}
