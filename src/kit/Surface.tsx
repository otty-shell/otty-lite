import type { ReactNode } from "react";
import { cx } from "./cx";
import "./kit.css";

/** The background layer a Surface paints (`Surface` enum in surface.rs). */
export type SurfaceKind = "chrome" | "panel" | "canvas";

export interface SurfaceProps {
  children?: ReactNode;
  /** "chrome": title bar and menu rail; "panel": side panels and their headers; "canvas": the working area behind content. */
  surface: SurfaceKind;
  /** For a fixed size, padding or alignment, which the caller of the unfinished container still sets. */
  className?: string;
}

/**
 * `surface` (surface.rs): a container that fills its parent, clips what
 * overflows and paints surface-chrome, surface-panel or surface-canvas with
 * the text-body text color.
 */
export function Surface({ children, surface, className }: SurfaceProps) {
  return <div className={cx("otl-surface", `otl-surface--${surface}`, className)}>{children}</div>;
}
