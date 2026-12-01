import { Glyph, type KitIcon } from "./Glyph";
import { IconButton } from "./IconButton";
import { cx } from "./cx";
import "./kit.css";

export interface SearchFieldProps {
  /** The typed text, e.g. "lake". */
  value?: string;
  /** Shown while the field is empty, e.g. "Name or folder". */
  placeholder?: string;
  /** The search icon before the text. Default "search". */
  icon?: KitIcon;
  /** The input has the focus: a `focus` border and the caret after the text. */
  focused?: boolean;
  /** No input handler (`on_input`): the background and the value fade to 45%. */
  disabled?: boolean;
  /**
   * Tooltip of the clear cross (`on_clear`), e.g. "Clear the search (Esc)".
   * With it the cross shows while there is text.
   */
  clearLabel?: string;
  /** Pointer over the clear cross: the cross turns text-strong. */
  clearHovered?: boolean;
  /** The cross shows its tooltip. */
  clearTooltipOpen?: boolean;
}

/** Edge of the search icon (`ICON_SIZE`). */
const ICON_SIZE = 13;

/**
 * `SearchField` (search_field.rs): a small search input one CONTROL_MD
 * (28px) high that fills its width, such as the project search of the left
 * panel. Boxed as a form input (field_chrome.rs `input_style`:
 * surface-raised, radius-sm, a 1px line-soft border that is `focus` while
 * focused) with 13/20 UI text (`BODY`); the 13px search icon in text-muted
 * 8px in from the left (`PADDING_X`), the text 6px after it (`GAP`), and
 * room kept on the right for the clear cross, a Tiny IconButton (14px)
 * without hover background that shows while there is text.
 */
export function SearchField({
  value = "",
  placeholder = "",
  icon = "search",
  focused = false,
  disabled = false,
  clearLabel,
  clearHovered = false,
  clearTooltipOpen = false,
}: SearchFieldProps) {
  const hasCross = clearLabel !== undefined && value !== "";

  return (
    <div className={cx("otl-search-field", focused && "is-focused", disabled && "is-disabled")} role="searchbox" aria-label={placeholder}>
      <Glyph name={icon} size={ICON_SIZE} className="otl-search-field__icon" />
      <span className="otl-search-field__text">
        {value ? <span className="otl-search-field__value">{value}</span> : null}
        {focused ? <span className="otl-search-field__caret" aria-hidden /> : null}
        {value ? null : <span className="otl-search-field__placeholder">{placeholder}</span>}
      </span>
      <span className="otl-search-field__cross">
        {hasCross ? (
          <IconButton icon="cross" label={clearLabel} size="tiny" hoverBackground={false} hovered={clearHovered} tooltipOpen={clearTooltipOpen} />
        ) : null}
      </span>
    </div>
  );
}
