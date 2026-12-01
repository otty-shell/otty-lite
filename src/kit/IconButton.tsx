import { Glyph, type KitIcon } from "./Glyph";
import { Tooltip } from "./Tooltip";
import { cx } from "./cx";
import "./kit.css";

/** `IconButtonSize`: Medium 28px (`control-md`), Small 24px (`control-sm`), Tiny 14px (`TINY_EDGE`). */
export type IconButtonSize = "medium" | "small" | "tiny";
/** `IconTone`: idle icon color text-muted, accent or status-error (on surface-danger-hover while hovered). */
export type IconTone = "default" | "accent" | "danger";

export interface IconButtonProps {
  icon: KitIcon;
  /** Tooltip text (the kit's `tooltip`) and accessible name. */
  label: string;
  size?: IconButtonSize;
  tone?: IconTone;
  /** Pointer over (or pressing) the button: hover background and brighter icon (`IconHover`). */
  hovered?: boolean;
  /** No press message (`on_press_maybe(None)`): the icon keeps its idle color at 45% (`icon_opacity`) and hover draws nothing. */
  disabled?: boolean;
  /** `hover_background(false)`: only the icon lights up on hover. */
  hoverBackground?: boolean;
  /** Count in the status-error pill at the top right (`badge`); 0 hides it, above 99 (`BADGE_MAX`) shows "99+". */
  badge?: number;
  /** Shows the tooltip below the button. */
  tooltipOpen?: boolean;
}

/** `ICON_SIZE` (16) in Medium and Small, `TINY_ICON_SIZE` (10) in Tiny. */
const ICON_EDGE: Record<IconButtonSize, number> = { medium: 16, small: 16, tiny: 10 };

/** Text of the badge: nothing for 0, "99+" above 99 (`badge_text`). */
function badgeText(count: number): string | null {
  if (count <= 0) return null;
  return count > 99 ? "99+" : String(count);
}

/**
 * `IconButton` (icon_button.rs): square icon-only button, radius-sm, with
 * its label in the kit's tooltip below. The icon is text-muted, accent or
 * status-error and turns text-strong (danger: text-danger) under the
 * pointer anywhere on the button; the background is surface-raised
 * (danger: surface-danger-hover) while hovered, unless `hoverBackground` is
 * off. A disabled button neither lights up nor draws a background.
 */
export function IconButton({
  icon,
  label,
  size = "medium",
  tone = "default",
  hovered = false,
  disabled = false,
  hoverBackground = true,
  badge = 0,
  tooltipOpen = false,
}: IconButtonProps) {
  const count = badgeText(badge);
  const isHovered = hovered && !disabled;

  return (
    <Tooltip label={label} open={tooltipOpen}>
      <span
        className={cx(
          "otl-icon-button",
          `otl-icon-button--${size}`,
          `otl-tone--${tone}`,
          isHovered && "is-hovered",
          isHovered && hoverBackground && "has-hover-background",
          disabled && "is-disabled",
        )}
        role="button"
        aria-label={label}
        aria-disabled={disabled || undefined}
      >
        <Glyph name={icon} size={ICON_EDGE[size]} className="otl-icon-button__icon" />
        {count ? <span className="otl-icon-button__badge">{count}</span> : null}
      </span>
    </Tooltip>
  );
}
