import { Glyph, type KitIcon } from "./Glyph";
import { Kbd } from "./Kbd";
import { cx } from "./cx";
import "./kit.css";

export interface ActionTileProps {
  icon: KitIcon;
  label: string;
  /** Shortcut hint at the right edge, e.g. "Ctrl T". */
  shortcut?: string;
  /** Muted mono note at the right edge, such as a site name. */
  note?: string;
  /** Draws the icon in `accent` instead of text-strong (the first tile of a list). */
  accent?: boolean;
  /** Pointer over the tile (or pressed): surface-hover. */
  hovered?: boolean;
}

/**
 * `ActionTile` (action_tile.rs): the large row button of an EmptyCard, as
 * wide as its room and 44px high (`size::ACTION_TILE`), padding 0 12 and
 * parts 12 apart (`GAP`), on surface-raised (surface-hover while hovered or
 * pressed), radius-sm: the 16px icon (`ICON_SIZE`), the label in BODY size
 * text-strong, then the note (SMALL size, mono, text-muted) and the Kbd.
 */
export function ActionTile({ icon, label, shortcut, note, accent = false, hovered = false }: ActionTileProps) {
  return (
    <span className={cx("otl-action-tile", accent && "is-accent", hovered && "is-hovered")} role="button">
      <Glyph name={icon} size={16} className="otl-action-tile__icon" />
      <span className="otl-action-tile__label">{label}</span>
      {note !== undefined ? <span className="otl-action-tile__note">{note}</span> : null}
      {shortcut !== undefined ? <Kbd label={shortcut} /> : null}
    </span>
  );
}
