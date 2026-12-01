import { Glyph, type KitIcon } from "./Glyph";
import { Kbd } from "./Kbd";
import { TargetDot, type TargetKind } from "./TargetDot";
import { matchPieces, paletteMatches } from "./layout.mjs";
import { cx } from "./cx";
import "./kit.css";

/** One entry of the command palette (`PaletteItem` in palette_list.rs). */
export interface PaletteItem {
  /** Name of the group the entry is listed under, e.g. "Sessions". */
  group: string;
  /** Main text of the entry. */
  title: string;
  /** Muted mono text after the title, such as a host or a path; the query is matched against it too. */
  detail?: string;
  /** Target whose dot is drawn before the title. */
  target?: TargetKind;
  /** Shortcut hint on the right, e.g. "Alt 1". */
  shortcut?: string;
}

/** A key hint of the footer (`CommandPalette::hint`): the keys, then the muted label. */
export interface PaletteHint {
  keys: string;
  label: string;
}

export interface CommandPaletteProps {
  /** Every entry; the palette lists the ones that match `query`, group by group (`PaletteList`). */
  items: PaletteItem[];
  /** The typed query. */
  query?: string;
  /** Shown while the input is empty. */
  placeholder?: string;
  /** Muted line shown when nothing matches, e.g. "No matches". */
  noMatches?: string;
  /** Key hints of the footer; no footer without them. */
  hints?: PaletteHint[];
  /** Position of the lit entry among the matches (↓/↑, `PaletteList::highlight`). */
  highlighted?: number;
  /** Position of the entry under the pointer among the matches: lit too. */
  hovered?: number;
  /** The input has the focus: the caret after the query. Default true, as the app focuses it on open. */
  focused?: boolean;
  /** The search icon before the input. Default "search". */
  icon?: KitIcon;
}

/** Edge of the search icon (`ICON_SIZE`). */
const ICON_SIZE = 14;
/** Key name on the close hint in the input row (`ESC_KEY`). */
const ESC_KEY = "Esc";

/**
 * `CommandPalette` (command_palette.rs, palette_list.rs): a PALETTE (560px)
 * card on surface-overlay, radius-lg, shadow-popover, padding SPACE_2 (6).
 * The input row PALETTE_INPUT (40) high, padding 0 10, items 10px apart
 * (`INPUT_GAP`): the 14px search icon in text-muted, the 14px input
 * (text-strong, placeholder text-muted, no frame) and the Esc Kbd; a `line`
 * rule; the list 4px under it (`LIST_GAP`), at most 12 entries tall: a
 * menu heading before the first entry of each group, then entries
 * PALETTE_ITEM (32) high in the look of a menu item (`list_row`): target
 * dot, the 13px title with the matched part semibold text-strong, the
 * 11.5px mono detail in text-muted and the shortcut Kbd, SPACE_3 (8) apart;
 * or the 13px muted no-matches line. The footer (padding 8 10 4) has the
 * key hints SPACE_5 (16) apart, each a Kbd and an 11.5px muted label 4px
 * after it.
 */
export function CommandPalette({
  items,
  query = "",
  placeholder = "",
  noMatches,
  hints = [],
  highlighted,
  hovered,
  focused = true,
  icon = "search",
}: CommandPaletteProps) {
  const matches = paletteMatches(items, query);
  let group: string | undefined;

  return (
    <div className="otl-command-palette" role="dialog" aria-label={placeholder}>
      <div className="otl-command-palette__input-row">
        <Glyph name={icon} size={ICON_SIZE} className="otl-command-palette__icon" />
        <span className="otl-command-palette__input" role="combobox" aria-expanded={matches.length > 0}>
          {query ? <span className="otl-command-palette__value">{query}</span> : null}
          {focused ? <span className="otl-command-palette__caret" aria-hidden /> : null}
          {query ? null : <span className="otl-command-palette__placeholder">{placeholder}</span>}
        </span>
        <Kbd label={ESC_KEY} />
      </div>
      <div className="otl-command-palette__rule" />
      <div className="otl-command-palette__entries" role="listbox">
        {matches.map((found, index) => {
          const item = items[found.index];
          const heading =
            item.group !== group ? (
              <div className="otl-menu__heading" role="presentation">
                {item.group}
              </div>
            ) : null;
          group = item.group;
          const isLit = highlighted === index || hovered === index;

          return (
            <div key={found.index} className="otl-command-palette__group-entry">
              {heading}
              <div className={cx("otl-menu__item otl-command-palette__item", isLit && "is-lit")} role="option" aria-selected={isLit}>
                {item.target ? <TargetDot kind={item.target} /> : null}
                <span className="otl-command-palette__title">
                  {matchPieces(item.title, found.ranges).map((piece, pieceIndex) => (
                    <span key={pieceIndex} className={cx(piece.isMatch && "is-match")}>
                      {piece.text}
                    </span>
                  ))}
                </span>
                {item.detail !== undefined ? <span className="otl-command-palette__detail">{item.detail}</span> : null}
                {item.shortcut !== undefined ? <Kbd label={item.shortcut} /> : null}
              </div>
            </div>
          );
        })}
        {matches.length === 0 && noMatches !== undefined ? <div className="otl-command-palette__no-matches">{noMatches}</div> : null}
      </div>
      {hints.length > 0 ? (
        <div className="otl-command-palette__footer">
          {hints.map((hint) => (
            <span key={`${hint.keys} ${hint.label}`} className="otl-command-palette__hint">
              <Kbd label={hint.keys} />
              <span className="otl-command-palette__hint-label">{hint.label}</span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
