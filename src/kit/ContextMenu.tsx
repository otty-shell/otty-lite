import { anchorPosition } from "./layout.mjs";
import { Menu, menuSize, type MenuProps } from "./Menu";
import "./kit.css";

/** `MenuPlace`: the pointer, from the top-left corner of an area, and the size of that area. */
export interface MenuPlace {
  cursor: { x: number; y: number };
  area: { width: number; height: number };
}

export interface ContextMenuProps extends MenuProps {
  /** Where the right click was and the area the menu stays inside. */
  place: MenuPlace;
}

/** `MARGIN` (space-2): gap between the pointer and the menu, and between the menu and the edges of its area. */
const MARGIN = 6;

/**
 * `context_menu` (context_menu.rs): a Menu opened at the pointer, MARGIN (6)
 * right of and under it, flipped to the left or up when it does not fit, and
 * always MARGIN inside its area (`anchor_position`, geometry.rs). A layer as
 * large as the area: put it over the area, like OttyWindow's `overlay`.
 */
export function ContextMenu({ place, entries, width }: ContextMenuProps) {
  const size = menuSize(entries, width);
  const corner = anchorPosition(place.cursor, place.area, size.width, size.height, MARGIN);

  return (
    <div className="otl-context-menu" style={{ width: place.area.width, height: place.area.height }}>
      <div className="otl-context-menu__menu" style={{ left: corner.x, top: corner.y }}>
        <Menu entries={entries} width={size.width} />
      </div>
    </div>
  );
}
