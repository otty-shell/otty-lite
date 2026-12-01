import { Glyph, type KitIcon } from "./Glyph";
import { Kbd } from "./Kbd";
import { Tooltip } from "./Tooltip";
import { cx } from "./cx";
import "./kit.css";

/** `ModePin`: the pin toggle at the end of a ModeRow. */
export type ModePin =
  /** No toggle, for Terminal, which cannot be unpinned; a blank keeps the shortcuts lined up. */
  | { kind: "hidden" }
  /** Pinned: filled pin in accent; `label` is the tooltip, e.g. "Unpin". */
  | { kind: "pinned"; label: string }
  /** Not pinned: pin outline in text-faint; `label` is the tooltip, e.g. "Pin". */
  | { kind: "unpinned"; label: string }
  /** Cannot be pinned now: the outline at 45%, never lit; `hint` is the tooltip, e.g. "Unpin another mode first". */
  | { kind: "disabled"; hint: string };

/** One mode of a ModeMenuSection (`ModeRow`). */
export interface ModeRow {
  icon: KitIcon;
  /** Mode name, e.g. "Containers". */
  name: string;
  /** Key hint after the name, e.g. "Ctrl Shift 2". */
  shortcut?: string;
  /** Default `{ kind: "hidden" }`. */
  pin?: ModePin;
  /** Pointer over the name: surface-hover, text-strong, as a menu item. */
  hovered?: boolean;
  /** Pointer over the pin: surface-raised behind it and a text-strong pin, unless it is disabled. */
  pinHovered?: boolean;
  /** Shows the pin's tooltip. */
  pinTooltipOpen?: boolean;
}

/** A labelled group of rows (`ModeMenuSection`). */
export interface ModeMenuSection {
  /** E.g. "Pinned" or "Other modes". */
  label: string;
  /** At the right of the label, e.g. "1 of 4". */
  note?: string;
  rows: ModeRow[];
  /** Muted line under the rows, for an empty section, e.g. "No other modes yet. Kubernetes will appear here." */
  hint?: string;
}

export interface ModeMenuProps {
  sections: ModeMenuSection[];
}

/** The pin toggle, or a blank as wide as one (`pin_view`). */
function PinToggle({ pin, hovered, tooltipOpen }: { pin: ModePin; hovered: boolean; tooltipOpen: boolean }) {
  if (pin.kind === "hidden") return <span className="otl-mode-menu__pin-blank" aria-hidden />;

  const isPinned = pin.kind === "pinned";
  const isEnabled = pin.kind !== "disabled";
  const hint = pin.kind === "disabled" ? pin.hint : pin.label;
  const isLit = hovered && isEnabled;

  return (
    <Tooltip label={hint} open={tooltipOpen}>
      <span
        className={cx(
          "otl-mode-menu__pin",
          isPinned ? "is-pinned" : "is-unpinned",
          isLit && "is-hovered",
          !isEnabled && "is-disabled",
        )}
        role="button"
        aria-label={hint}
        aria-pressed={isPinned}
        aria-disabled={!isEnabled || undefined}
      >
        <Glyph name={isPinned ? "pin-filled" : "pin"} size={14} />
      </span>
    </Tooltip>
  );
}

/**
 * `ModeMenu` (mode_menu.rs): the All modes menu, opened by the "⋯" of the
 * ModeSwitcher. MODE_MENU (300) wide, MENU_PADDING (5), the Menu surface
 * (surface-overlay, radius-md, shadow-popover). A section: its label and
 * note in 12px text-muted, padding 6 10 4; its rows; a hint line in 12.5px
 * text-muted, padding 6 10, that wraps. A row: the name button (ROW 30 high,
 * padding 0 6 0 8, the menu item look) with a MODE_ICON_TILE (22) tile
 * (surface-raised, radius 5, a 13px text-muted icon), the 12.5px name and
 * the key hint, ROW_GAP (10) apart; then, 4 (space-1) after it and 6 from
 * the edge, a control-sm (24) pin toggle with a 14px pin.
 */
export function ModeMenu({ sections }: ModeMenuProps) {
  return (
    <div className="otl-mode-menu" role="menu">
      {sections.map((section) => (
        <div key={section.label} className="otl-mode-menu__section">
          <div className="otl-mode-menu__label">
            <span className="otl-mode-menu__label-text">{section.label}</span>
            {section.note !== undefined ? <span>{section.note}</span> : null}
          </div>
          {section.rows.map((row) => (
            <div key={row.name} className="otl-mode-menu__row">
              <span
                className={cx("otl-mode-menu__name", row.hovered && "is-lit")}
                role="menuitem"
                data-menu-item={row.name}
              >
                <span className="otl-mode-menu__tile">
                  <Glyph name={row.icon} size={13} />
                </span>
                <span className="otl-mode-menu__text">{row.name}</span>
                {row.shortcut ? <Kbd label={row.shortcut} /> : null}
              </span>
              <PinToggle
                pin={row.pin ?? { kind: "hidden" }}
                hovered={row.pinHovered ?? false}
                tooltipOpen={row.pinTooltipOpen ?? false}
              />
            </div>
          ))}
          {section.hint !== undefined ? <div className="otl-mode-menu__hint">{section.hint}</div> : null}
        </div>
      ))}
    </div>
  );
}
