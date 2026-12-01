import { IconButton } from "./IconButton";
import { cx } from "./cx";
import "./kit.css";

/**
 * `SessionTone`: the color of the state word of a SessionRow, and of the
 * note of a TreeRow: text-muted, status-warn, status-ok, status-error.
 */
export type SessionTone = "muted" | "waiting" | "done" | "failed";

export interface SessionRowProps {
  /** Program, e.g. "zsh". */
  title: string;
  /** Folder in mono, muted, e.g. "~"; it takes the room left and ends with "…". */
  folder?: string;
  /** The active session: surface-selected background, text-strong title. */
  selected?: boolean;
  /** Pointer over the row: surface-raised background (not on a selected row); shows the close cross when closable. */
  hovered?: boolean;
  /** State word after the title (after the folder when there is one), e.g. "editor". */
  state?: { word: string; tone: SessionTone };
  /** Has a close cross (`on_close`): the row keeps room for it at the right edge. */
  closable?: boolean;
  /** Tooltip of the close cross (`on_close` label). Default "Close session". */
  closeLabel?: string;
  /** Pointer over the close cross: it turns text-strong (the row counts as hovered). */
  closeHovered?: boolean;
  /** Shows the tooltip of the close cross. */
  closeTooltipOpen?: boolean;
}

/**
 * `SessionRow` (session_row.rs): ROW (30) high, radius-sm, padding left
 * SESSION_INDENT (23) so the title lines up with the group name, right
 * PADDING_RIGHT (8), or control-sm + GAP (32) with a close cross; parts GAP
 * (8) apart on one line. The body title (text-body, text-strong when
 * selected) takes its room first, then the caption state word in its tone;
 * the mono caption folder in text-muted takes what is left. Each ends with
 * "…" when cut. The close cross is a Small IconButton without hover
 * background, shown at the right edge while the pointer is over the row.
 */
export function SessionRow({
  title,
  folder,
  selected = false,
  hovered = false,
  state,
  closable = false,
  closeLabel = "Close session",
  closeHovered = false,
  closeTooltipOpen = false,
}: SessionRowProps) {
  const isHovered = hovered || closeHovered;

  return (
    <div
      className={cx("otl-session-row", selected && "is-selected", isHovered && "is-hovered", closable && "is-closable")}
      role="button"
      aria-current={selected || undefined}
    >
      <span className="otl-session-row__title">{title}</span>
      {folder ? <span className="otl-session-row__folder">{folder}</span> : null}
      {state ? <span className={`otl-session-row__state otl-session-tone--${state.tone}`}>{state.word}</span> : null}
      {closable && isHovered ? (
        <span className="otl-session-row__close">
          <IconButton
            icon="cross"
            label={closeLabel}
            size="small"
            hoverBackground={false}
            hovered={closeHovered}
            tooltipOpen={closeTooltipOpen}
          />
        </span>
      ) : null}
    </div>
  );
}
