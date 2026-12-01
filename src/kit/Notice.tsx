import { Glyph, type KitIcon } from "./Glyph";
import { Tooltip } from "./Tooltip";
import { cx } from "./cx";
import "./kit.css";

/** `NoticeTone` (notice.rs): an error, a warning, or that an action finished. */
export type NoticeTone = "error" | "warn" | "success";

/** The icon the app passes for each tone (assets/svg `notice-error`, `notice-warn`, `notice-done`). */
const TONE_ICON: Record<NoticeTone, KitIcon> = {
  error: "notice-error",
  warn: "notice-warn",
  success: "notice-done",
};

export interface NoticeProps {
  text: string;
  /** Default "error", as `Notice::new`. */
  tone?: NoticeTone;
  /** The leading icon; by default the icon the app passes for the tone. */
  icon?: KitIcon;
  /** `Notice::floating`: over content, as a toast; casts shadow-popover. */
  floating?: boolean;
  /** `on_dismiss`: shows the dismiss cross with this tooltip, e.g. "Dismiss". */
  dismissLabel?: string;
  /** Pointer over the dismiss cross: text-strong on a surface-hover square. */
  dismissHovered?: boolean;
  /** Shows the tooltip of the dismiss cross. */
  dismissTooltipOpen?: boolean;
  /** `on_press`: a press on the notice leads somewhere; the pointer is a hand over it. */
  pressable?: boolean;
}

/**
 * `Notice` (notice.rs): the icon, the text and the dismiss cross 10 apart
 * (`GAP`), padding 9 12 (`PADDING`), radius-md, as wide as its room; the
 * text is LABEL size (12.5, `TEXT_SIZE`) and wraps. The icon is 16px
 * (`ICON_SIZE`); the cross 12px (`CROSS_SIZE`) in a 16px button
 * (`DISMISS_SIZE`) with radius-xs. Error: text-danger on surface-danger,
 * the icon status-error. Warn: status-warn text and icon on 12% of
 * status-warn (`WARN_WASH`). Success: text-strong on surface-overlay with a
 * 1px `line` border, the icon status-ok. The cross rests in text-danger,
 * status-warn or text-muted. Floating adds shadow-popover.
 */
export function Notice({
  text,
  tone = "error",
  icon,
  floating = false,
  dismissLabel,
  dismissHovered = false,
  dismissTooltipOpen = false,
  pressable = false,
}: NoticeProps) {
  return (
    <div
      className={cx("otl-notice", `otl-notice--${tone}`, floating && "is-floating", pressable && "is-pressable")}
      role={tone === "success" ? "status" : "alert"}
    >
      <Glyph name={icon ?? TONE_ICON[tone]} size={16} className="otl-notice__icon" />
      <span className="otl-notice__text">{text}</span>
      {dismissLabel !== undefined ? (
        <Tooltip label={dismissLabel} open={dismissTooltipOpen}>
          <span className={cx("otl-notice__dismiss", dismissHovered && "is-hovered")} role="button" aria-label={dismissLabel}>
            <Glyph name="cross" size={12} />
          </span>
        </Tooltip>
      ) : null}
    </div>
  );
}
