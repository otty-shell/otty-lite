import { Glyph, type KitIcon } from "./Glyph";
import { IconButton } from "./IconButton";
import { cx } from "./cx";
import "./kit.css";

/** One past notification (`NotificationRow`). */
export interface NotificationRow {
  /** What happened, e.g. "Could not stop web-1: busy"; long text wraps. */
  text: string;
  /** How long ago, e.g. "3 min ago". */
  age: string;
  /** A finished action (`success`): the success icon in status-ok, not the error icon in status-error. */
  success?: boolean;
  /** A press opens what it tells about (`on_press`): the pointer is a hand over it. */
  opens?: boolean;
  /** Pointer over the row: surface-hover. */
  hovered?: boolean;
  /** Pointer over the cross: it turns text-strong (the row counts as hovered). */
  removeHovered?: boolean;
  /** Shows the tooltip of the cross. */
  removeTooltipOpen?: boolean;
}

export interface NotificationListProps {
  /** E.g. "Notifications". */
  title: string;
  /** Newest first. */
  rows: NotificationRow[];
  /** Muted text shown while there are no rows, e.g. "No notifications". */
  empty?: string;
  /** Tooltip of the cross of every row, e.g. "Remove". */
  removeLabel?: string;
  /** The Clear all button in the header (`clear`); leave out for none. */
  clear?: {
    /** Tooltip, e.g. "Clear all". */
    label: string;
    /** Default "broom", as the app passes. */
    icon?: KitIcon;
    /** No message, as when there is nothing to clear: faded. */
    disabled?: boolean;
    hovered?: boolean;
    tooltipOpen?: boolean;
  };
  /** Icon of an error row. Default "notice-error", as the app passes. */
  icon?: KitIcon;
  /** Icon of a success row (`success_icon`). Default "notice-done", as the app passes. */
  successIcon?: KitIcon;
}

/**
 * `NotificationList` (notification_list.rs): the popup list of past
 * notifications under the bell. LIST_WIDTH (360) wide, LIST_PADDING (5,
 * MENU_PADDING), the Menu surface. The header: the title in 13px
 * (TITLE_SIZE) semibold text-strong and a Small Clear all IconButton,
 * padding 0 4 4 10. No rows: the empty text in 12.5px text-muted, padding
 * 8 10. The rows scroll past LIST_MAX_HEIGHT (420). A row: padding 6 4 6 10,
 * radius-xs, surface-hover under the pointer; a 14px (ICON_SIZE) icon in the
 * tone's color, ROW_GAP (10) before the text (12.5px text-body, wraps) with
 * the age under it 2px lower (12px text-muted); then, 4 after, the cross: a
 * Small IconButton without hover background. Icon and cross are centred on
 * the text.
 */
export function NotificationList({
  title,
  rows,
  empty = "",
  removeLabel = "",
  clear,
  icon = "notice-error",
  successIcon = "notice-done",
}: NotificationListProps) {
  return (
    <div className="otl-notification-list" role="dialog" aria-label={title}>
      <div className="otl-notification-list__header">
        <span className="otl-notification-list__title">{title}</span>
        {clear ? (
          <IconButton
            icon={clear.icon ?? "broom"}
            label={clear.label}
            size="small"
            disabled={clear.disabled}
            hovered={clear.hovered}
            tooltipOpen={clear.tooltipOpen}
          />
        ) : null}
      </div>
      {rows.length === 0 ? (
        <div className="otl-notification-list__empty">{empty}</div>
      ) : (
        <div className="otl-notification-list__rows">
          {rows.map((row, index) => {
            const isHovered = (row.hovered ?? false) || (row.removeHovered ?? false);
            return (
              <div
                key={index}
                className={cx("otl-notification-list__row", isHovered && "is-hovered", row.opens && "opens")}
              >
                <span className={cx("otl-notification-list__icon", row.success ? "is-success" : "is-error")}>
                  <Glyph name={row.success ? successIcon : icon} size={14} />
                </span>
                <span className="otl-notification-list__words">
                  <span className="otl-notification-list__text">{row.text}</span>
                  <span className="otl-notification-list__age">{row.age}</span>
                </span>
                <IconButton
                  icon="cross"
                  label={removeLabel}
                  size="small"
                  hoverBackground={false}
                  hovered={row.removeHovered}
                  tooltipOpen={row.removeTooltipOpen}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
