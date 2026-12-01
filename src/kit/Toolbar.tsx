import type { ReactNode } from "react";
import type { KitIcon } from "./Glyph";
import { Glyph } from "./Glyph";
import { IconButton } from "./IconButton";
import { Menu } from "./Menu";
import { Tooltip } from "./Tooltip";
import { TABLE_SEARCH_MAX, TABLE_SEARCH_MIN, toolbarFit } from "./layout.mjs";
import { cx } from "./cx";
import "./kit.css";

/** One action of a Toolbar (`ToolbarItem` in toolbar.rs). */
export interface ToolbarItem {
  icon: KitIcon;
  /** Tooltip, and the menu item text once it moves into the "⋯" menu. */
  label: string;
  /** No press message. */
  disabled?: boolean;
  hovered?: boolean;
  tooltipOpen?: boolean;
}

export interface OverflowMenuProps {
  /** Tooltip of the "⋯" button, e.g. "More actions". */
  label: string;
  /** Labels of the items in the menu. */
  items: Array<{ label: string; disabled?: boolean; hovered?: boolean }>;
  /** The menu is open under the button, aligned to its right edge: the button shows surface-hover. */
  open?: boolean;
  /** Pointer over the button: surface-raised behind it, the dots text-strong. */
  hovered?: boolean;
  /** Tooltip under the button; never while the menu is open. */
  tooltipOpen?: boolean;
}

/** Edge of the dots (`ICON_SIZE` in overflow_menu.rs). */
const DOTS_SIZE = 16;

/**
 * `OverflowMenu` (overflow_menu.rs): a medium "⋯" button (28px, 16px dots in
 * text-muted, text-strong under the pointer) with a radius-sm background:
 * surface-raised under the pointer, surface-hover while its menu is open. It
 * opens a Menu 4px under itself (`MENU_GAP`), aligned to its right edge.
 */
export function OverflowMenu({ label, items, open = false, hovered = false, tooltipOpen = false }: OverflowMenuProps) {
  return (
    <span className="otl-overflow-menu">
      <Tooltip label={label} open={tooltipOpen && !open}>
        <span
          className={cx("otl-overflow-menu__button", hovered && "is-hovered", open && "is-open")}
          role="button"
          aria-label={label}
          aria-expanded={open}
        >
          <Glyph name="dots" size={DOTS_SIZE} />
        </span>
      </Tooltip>
      {open ? (
        <span className="otl-overflow-menu__menu">
          <Menu entries={items.map((item) => ({ label: item.label, disabled: item.disabled, hovered: item.hovered }))} />
        </span>
      ) : null}
    </span>
  );
}

export interface ToolbarProps {
  /** The field at the start of the row, e.g. a TagSearchField; it fills the width it gets. */
  field?: ReactNode;
  /** Width range of the field; default the search over a table, 140 to 320 (`size::TABLE_SEARCH_MIN`, `size::TABLE_SEARCH_MAX`). */
  fieldMinWidth?: number;
  fieldMaxWidth?: number;
  items: ToolbarItem[];
  /** Tooltip of the "⋯" button. Default "More actions". */
  moreLabel?: string;
  /**
   * Width of the toolbar in px. With it, the field width and the buttons
   * that move into the "⋯" menu follow `fit` of toolbar.rs. Without it the
   * field takes up to its largest width and every button shows.
   */
  width?: number;
  /** The "⋯" menu is open. */
  menuOpen?: boolean;
  /** Pointer over the "⋯" button. */
  moreHovered?: boolean;
}

/**
 * `Toolbar` (toolbar.rs): the field, a gap of at least 12px that takes the
 * free room, then medium icon buttons 6px apart; buttons that do not fit
 * move, last first, into a trailing "⋯" OverflowMenu.
 */
export function Toolbar({
  field,
  fieldMinWidth = TABLE_SEARCH_MIN,
  fieldMaxWidth = TABLE_SEARCH_MAX,
  items,
  moreLabel = "More actions",
  width,
  menuOpen = false,
  moreHovered = false,
}: ToolbarProps) {
  const fit =
    width === undefined
      ? { fieldWidth: fieldMaxWidth, shown: items.length }
      : toolbarFit(width, field === undefined ? null : { min: fieldMinWidth, max: fieldMaxWidth }, items.length);
  const shown = items.slice(0, fit.shown);
  const hidden = items.slice(fit.shown);

  return (
    <div className="otl-toolbar" style={width === undefined ? undefined : { width }}>
      {field !== undefined ? (
        <div
          className="otl-toolbar__field"
          style={width === undefined ? { flexBasis: fieldMaxWidth, minWidth: fieldMinWidth } : { width: fit.fieldWidth, flex: "none" }}
        >
          {field}
        </div>
      ) : null}
      <span className="otl-toolbar__gap" />
      <div className="otl-toolbar__buttons">
        {shown.map((item) => (
          <IconButton
            key={item.label}
            icon={item.icon}
            label={item.label}
            disabled={item.disabled}
            hovered={item.hovered}
            tooltipOpen={item.tooltipOpen}
          />
        ))}
        {hidden.length > 0 ? (
          <OverflowMenu
            label={moreLabel}
            items={hidden.map((item) => ({ label: item.label, disabled: item.disabled }))}
            open={menuOpen}
            hovered={moreHovered}
          />
        ) : null}
      </div>
    </div>
  );
}
