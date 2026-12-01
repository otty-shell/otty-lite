import { ACTIVE_SCROLL_MARK_WIDTH, SCROLL_MARK_WIDTH } from "./metrics";

export interface ScrollMarkProps {
  top: number;
  height: number;
  /** The pointer is on its strip or drags it: 8 px wide in `scroll-mark-active`. */
  active?: boolean;
}

/**
 * `ScrollMark` (crates/ui/terminal/src/scroll_mark.rs): a 4 px bar at the
 * right edge of the pane that shows which part of the history is on screen.
 */
export function ScrollMark({ top, height, active = false }: ScrollMarkProps) {
  return (
    <div
      className={`otl-term-scroll-mark${active ? " otl-term-scroll-mark-active" : ""}`}
      style={{ top, height, width: active ? ACTIVE_SCROLL_MARK_WIDTH : SCROLL_MARK_WIDTH }}
      aria-hidden
    />
  );
}
