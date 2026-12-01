import { matchPieces } from "./layout.mjs";
import { cx } from "./cx";
import "./kit.css";

/** What a suggestion puts in the field (`SuggestionKind` in tag_search.rs). */
export type SuggestionKind = "key" | "name" | "value";

/** One entry of the suggestion list (`Suggestion` in tag_search.rs). */
export interface TagSuggestion {
  kind: SuggestionKind;
  text: string;
  /** Character ranges `[start, end)` of `text` that match the typed text, drawn bold in text-strong. */
  ranges?: ReadonlyArray<readonly [number, number]>;
  /** Lit by ↓/↑ or under the pointer: surface-hover, text-strong. */
  highlighted?: boolean;
}

export interface TagSearchFieldProps {
  /** The typed text, e.g. "status:" or "web". */
  value?: string;
  /** Shown while the field is empty, e.g. "Filter by name or key:value". */
  placeholder?: string;
  /** The input has the focus: `focus` border and a text cursor after the text. */
  focused?: boolean;
  /** No action handler: the background and the value fade to 45%. */
  disabled?: boolean;
  /** The open suggestion list under the field; empty or left out: closed. */
  suggestions?: TagSuggestion[];
}

/** What follows a key in its suggestion (`KEY_END`). */
const KEY_END = ":";

function SuggestionRow({ suggestion }: { suggestion: TagSuggestion }) {
  const isKey = suggestion.kind === "key";

  return (
    <div className={cx("otl-menu__item otl-tag-suggestion", suggestion.highlighted && "is-lit")} role="option" aria-selected={suggestion.highlighted ?? false}>
      <span className="otl-tag-suggestion__text">
        {matchPieces(suggestion.text, suggestion.ranges ?? []).map((piece, index) => (
          <span key={index} className={cx(piece.isMatch && "is-match", !piece.isMatch && isKey && "is-key")}>
            {piece.text}
          </span>
        ))}
        {isKey ? <span className="is-key">{KEY_END}</span> : null}
      </span>
    </div>
  );
}

/**
 * `TagSearchField` (tag_search_field.rs): a boxed mono input
 * (field_chrome.rs `mono_input`: 13/20, padding 7 11, surface-raised,
 * radius-sm, a 1px line-soft border that is `focus` while focused) that
 * fills its width, with the suggestion list floating 4px under it
 * (suggestion_input.rs, floating_list.rs `open_list`): at least 260px wide,
 * a menu surface with 30px rows (`list_row`), padding 0 10, 12.5px mono
 * text; a key is accent and ends with ":", the matched part is bold
 * text-strong (match_pieces.rs).
 */
export function TagSearchField({ value = "", placeholder = "", focused = false, disabled = false, suggestions = [] }: TagSearchFieldProps) {
  const isOpen = suggestions.length > 0;

  return (
    <div className={cx("otl-tag-search", focused && "is-focused", disabled && "is-disabled")}>
      <div className="otl-tag-search__input" role="searchbox" aria-label={placeholder} aria-expanded={isOpen}>
        {value ? <span className="otl-tag-search__value">{value}</span> : null}
        {focused ? <span className="otl-tag-search__cursor" aria-hidden /> : null}
        {value ? null : <span className="otl-tag-search__placeholder">{placeholder}</span>}
      </div>
      {isOpen ? (
        <div className="otl-menu otl-tag-search__list" role="listbox">
          {suggestions.map((suggestion, index) => (
            <SuggestionRow key={`${suggestion.kind} ${suggestion.text} ${index}`} suggestion={suggestion} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
