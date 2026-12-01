import { Kbd } from "./Kbd";
import { cx } from "./cx";
import "./kit.css";

/** One entry of a menu (`MenuItem`, a separator or a heading in menu.rs). */
export type MenuEntry =
  | {
      kind?: "item";
      label: string;
      /** Key hint at the right. */
      shortcut?: string;
      /** Marked as current (the keyboard-selected item); drawn like a hovered item, disabled or not. */
      active?: boolean;
      /** Pointer over the item: surface-hover, text-strong. */
      hovered?: boolean;
      /** Destructive: text-danger, surface-danger-hover when lit. */
      danger?: boolean;
      /** No press message: the label fades to 45% (`faded`) and the pointer lights nothing. */
      disabled?: boolean;
    }
  | { kind: "separator" }
  | { kind: "heading"; label: string };

/** `MENU_WIDTH`: width of a menu. */
export const MENU_WIDTH = 240;
/** `MENU_PADDING`: padding around the entries. */
const MENU_PADDING = 5;
/** `HEADING_HEIGHT`: padding 6 and 4 around a 12px line drawn 1.3 high. */
const HEADING_HEIGHT = 6 + 12 * 1.3 + 4;
/** `SEPARATOR_HEIGHT`: the 1px line and 4px above and under it. */
const SEPARATOR_HEIGHT = 4 + 1 + 4;
/** `size::ROW`: height of an item. */
const ROW = 30;

/** `Menu::size`: the size a menu of `entries` takes when drawn, to place it without measuring. */
export function menuSize(entries: readonly MenuEntry[], width: number = MENU_WIDTH): { width: number; height: number } {
  const rows = entries.reduce(
    (sum, entry) => sum + (entry.kind === "separator" ? SEPARATOR_HEIGHT : entry.kind === "heading" ? HEADING_HEIGHT : ROW),
    0,
  );
  return { width, height: 2 * MENU_PADDING + rows };
}

export interface MenuProps {
  entries: MenuEntry[];
  /** Width in px; `MENU_WIDTH` 240 by default. */
  width?: number;
}

/**
 * `Menu` (menu.rs): a context menu or dropdown list on surface-overlay,
 * padding 5, radius-md, popover shadow; items 30px, 12.5px text.
 */
export function Menu({ entries, width = MENU_WIDTH }: MenuProps) {
  return (
    <div className="otl-menu" role="menu" style={{ width }}>
      {entries.map((entry, index) => {
        if (entry.kind === "separator") {
          return <div key={index} className="otl-menu__separator" role="separator" />;
        }
        if (entry.kind === "heading") {
          return (
            <div key={index} className="otl-menu__heading">
              {entry.label}
            </div>
          );
        }

        const isDisabled = entry.disabled ?? false;
        // `item_style_with`: lit while active, or hovered unless disabled.
        const isLit = entry.active || (entry.hovered && !isDisabled);

        return (
          <div
            key={index}
            className={cx("otl-menu__item", isLit && "is-lit", entry.danger && "is-danger", isDisabled && "is-disabled")}
            role="menuitem"
            aria-disabled={isDisabled || undefined}
            data-menu-item={entry.label}
          >
            <span className="otl-menu__label">{entry.label}</span>
            {entry.shortcut ? <Kbd label={entry.shortcut} /> : null}
          </div>
        );
      })}
    </div>
  );
}
