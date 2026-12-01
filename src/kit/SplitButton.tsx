import { Glyph, type KitIcon } from "./Glyph";
import { IconButton } from "./IconButton";
import { Tooltip } from "./Tooltip";
import { cx } from "./cx";
import "./kit.css";

export interface SplitButtonProps {
  /** Icon of the primary half, drawn in the accent tone (`add-tab` in the app). */
  icon: KitIcon;
  /** Tooltip of the primary half, e.g. "New session (Ctrl Shift T)". */
  label: string;
  /** Tooltip of the chevron, e.g. "More ways to start a session". */
  menuLabel: string;
  /** The menu is open: the whole button sits on surface-raised. */
  menuOpen?: boolean;
  /** Pointer over the primary half. */
  hovered?: boolean;
  /** Pointer over the chevron: surface-raised behind it, text-strong chevron. */
  chevronHovered?: boolean;
  /** No primary press message: the plus fades to 45% and never lights up. */
  disabled?: boolean;
  /** No menu message: the chevron fades to 45%, never lights up and gets no hover background. */
  menuDisabled?: boolean;
  /** Shows the tooltip of the primary half. */
  tooltipOpen?: boolean;
  /** Shows the tooltip of the chevron. */
  menuTooltipOpen?: boolean;
}

/**
 * `SplitButton` (split_button.rs): a Small accent IconButton and a
 * SPLIT_CHEVRON x control-sm (18x24) chevron button with an 11px
 * (CHEVRON_SIZE) caret in text-muted, side by side in one radius-sm frame
 * that is surface-raised while the menu is open. The chevron: surface-raised
 * and a text-strong caret under the pointer, radius-sm. A part without a
 * message is drawn at DISABLED_OPACITY and not lit; its tooltip still shows.
 */
export function SplitButton({
  icon,
  label,
  menuLabel,
  menuOpen = false,
  hovered = false,
  chevronHovered = false,
  disabled = false,
  menuDisabled = false,
  tooltipOpen = false,
  menuTooltipOpen = false,
}: SplitButtonProps) {
  const isChevronHovered = chevronHovered && !menuDisabled;

  return (
    <span className={cx("otl-split-button", menuOpen && "is-menu-open")}>
      <IconButton
        icon={icon}
        label={label}
        size="small"
        tone="accent"
        hovered={hovered}
        disabled={disabled}
        tooltipOpen={tooltipOpen}
      />
      <Tooltip label={menuLabel} open={menuTooltipOpen}>
        <span
          className={cx("otl-split-button__chevron", isChevronHovered && "is-hovered", menuDisabled && "is-disabled")}
          role="button"
          aria-label={menuLabel}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-disabled={menuDisabled || undefined}
        >
          <Glyph name="caret-open" size={11} />
        </span>
      </Tooltip>
    </span>
  );
}
