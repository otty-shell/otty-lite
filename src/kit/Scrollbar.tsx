import type { ReactNode } from "react";
import { cx } from "./cx";
import "./kit.css";

/** Which ways the content scrolls: `scrollbar::vertical()`, `horizontal()` or `both()`. */
export type ScrollDirection = "vertical" | "horizontal" | "both";

/** Where the scroller lies along its bar, as parts (0 to 1) of the bar's length. */
export interface ScrollerPlace {
  start: number;
  length: number;
}

export interface ScrollbarProps {
  children: ReactNode;
  /** Default "vertical". */
  direction?: ScrollDirection;
  /** The scroller of the bar on the right edge; without it the content fits that way and no bar shows. */
  vertical?: ScrollerPlace;
  /** The scroller of the bar on the bottom edge; without it the content fits that way and no bar shows. */
  horizontal?: ScrollerPlace;
  /** The bar the pointer is on or drags: its scroller turns text-faint. */
  hovered?: "vertical" | "horizontal";
  /** For the size of the scrolled area. */
  className?: string;
}

function Bar({ axis, place, hovered, short }: { axis: "vertical" | "horizontal"; place: ScrollerPlace; hovered: boolean; short: boolean }) {
  const scroller =
    axis === "vertical"
      ? { top: `${place.start * 100}%`, height: `${place.length * 100}%` }
      : { left: `${place.start * 100}%`, width: `${place.length * 100}%` };

  return (
    <span className={cx("otl-scrollbar__rail", `otl-scrollbar__rail--${axis}`, short && "is-short")} aria-hidden>
      <span className={cx("otl-scrollbar__scroller", hovered && "is-hovered")} style={scroller} />
    </span>
  );
}

/**
 * `scrollbar` (scrollbar.rs): content in a scrolled area with the kit's thin
 * bars, WIDTH (4) wide with no margin, square, without a track, floating over
 * the content: the scroller in scrollbar-idle, text-faint while the pointer
 * is on it or drags it (`style`). A bar shows only while the content
 * overflows that way. Lite is static: the caller places the scroller.
 */
export function Scrollbar({ children, direction = "vertical", vertical, horizontal, hovered, className }: ScrollbarProps) {
  const showsVertical = direction !== "horizontal" && vertical !== undefined;
  const showsHorizontal = direction !== "vertical" && horizontal !== undefined;

  return (
    <div className={cx("otl-scrollbar", className)}>
      {children}
      {showsVertical ? <Bar axis="vertical" place={vertical} hovered={hovered === "vertical"} short={showsHorizontal} /> : null}
      {showsHorizontal ? <Bar axis="horizontal" place={horizontal} hovered={hovered === "horizontal"} short={showsVertical} /> : null}
    </div>
  );
}
