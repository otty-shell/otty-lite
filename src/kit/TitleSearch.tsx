import { Icon } from "./Icon";
import { Kbd } from "./Kbd";
import { cx } from "./cx";
import "./kit.css";

export interface TitleSearchProps {
  /** Title of the focused session, e.g. "zsh". */
  title: string;
  /** Command palette shortcut, e.g. "Ctrl Shift K". */
  shortcut: string;
  /** Pointer over the button: surface-hover and text-body. */
  hovered?: boolean;
}

/**
 * `TitleSearch` (title_search.rs): the title bar button that looks like a
 * search field, 480x26, surface-overlay with a 1px `line` border, radius-sm.
 */
export function TitleSearch({ title, shortcut, hovered = false }: TitleSearchProps) {
  return (
    <span className={cx("otl-title-search", hovered && "is-hovered")} role="button">
      <Icon name="search" size={13} className="otl-title-search__icon" />
      <span className="otl-title-search__title">{title}</span>
      <Kbd label={shortcut} />
    </span>
  );
}
