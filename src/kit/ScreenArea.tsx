import type { ReactNode } from "react";
import { cx } from "./cx";
import "./kit.css";

export interface ScreenAreaProps {
  /** One screen of the main area: a form, a card, a page. */
  children: ReactNode;
  /**
   * `ScreenArea::filling_height`: the area scrolls only sideways and the
   * screen always gets the room's height, for a page whose table scrolls
   * down on its own under its sticky header.
   */
  fillingHeight?: boolean;
  className?: string;
}

/**
 * `ScreenArea` (screen_area.rs): the one scroller of a screen of the main
 * area. In a room of at least SCREEN_MIN (592) the screen takes the room's
 * width; below that it keeps that width and the area scrolls sideways. A
 * screen lower than the room gets the room's height, so a form's footer
 * lands at the bottom; a taller one scrolls down. A screen that does not
 * fill the room, such as a card, is centred both ways while it fits. The
 * bars are thin ones that take no room. A child that should fill the room,
 * like iced's `Fill`, sets `flex: 1` and `margin: 0` (a child is centred by
 * auto margins).
 */
export function ScreenArea({ children, fillingHeight = false, className }: ScreenAreaProps) {
  return (
    <div className={cx("otl-screen-area", fillingHeight && "is-filling-height", className)}>
      <div className="otl-screen-area__room">{children}</div>
    </div>
  );
}
