import type { ReactNode } from "react";
import { EllipsisText } from "./EllipsisText";
import { Glyph, type KitIcon } from "./Glyph";
import { cx } from "./cx";
import "./kit.css";

/** `ICON_SIZE` of icon_chip.rs: the edge of the chip's icon. */
const ICON_SIZE = 14;

export interface IconChipProps {
  /** An icon by name, drawn ICON_SIZE (14) square in text-strong, or the caller's own element of that size. */
  icon: KitIcon | ReactNode;
  /** The name; cut with "…" only when the chip is wider than its room. */
  label: string;
  /** Pointer over (or pressing) the chip: surface-hover. */
  hovered?: boolean;
}

/**
 * `IconChip` (icon_chip.rs): a pressable chip, the icon and the name GAP
 * (SPACE_3, 8) apart on one line, padding 6 10 (`PADDING`), a 1px `line`
 * frame, radius-md, surface-hover under the pointer. The name is body text
 * (13/20) in text-strong that never wraps.
 */
export function IconChip({ icon, label, hovered = false }: IconChipProps) {
  return (
    <span className={cx("otl-icon-chip", hovered && "is-hovered")} role="button">
      {typeof icon === "string" ? <Glyph name={icon as KitIcon} size={ICON_SIZE} /> : icon}
      <span className="otl-icon-chip__name">
        <EllipsisText text={label} size={13} shrink={0} />
      </span>
    </span>
  );
}

export interface IconChipsProps {
  /** The chips, in order. */
  children: ReactNode;
}

/**
 * `icon_chips` (icon_chip.rs): chips side by side GAP (8) apart; those that
 * do not fit go to the next line whole, GAP below.
 */
export function IconChips({ children }: IconChipsProps) {
  return <div className="otl-icon-chips">{children}</div>;
}
