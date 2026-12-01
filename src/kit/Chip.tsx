import { IconButton } from "./IconButton";
import { TargetDot, type TargetKind } from "./TargetDot";
import { WrappedText } from "./WrappedText";
import { cx } from "./cx";
import "./kit.css";

export interface ChipProps {
  label: string;
  /** Target dot before the label (`target`). */
  target?: TargetKind;
  /** Muted note after the label, such as "this computer" (`note`). */
  note?: string;
  /** Label in the mono font, for paths (`mono`). */
  mono?: boolean;
  /**
   * Shows the clear cross after the texts (`on_clear(label, message)`): a
   * Small IconButton without hover background whose tooltip is this label,
   * e.g. "Show all containers".
   */
  clearLabel?: string;
  /** Pointer over the clear cross: the cross turns text-strong. */
  clearHovered?: boolean;
  /**
   * `wrap_within(max_width)`: the label wraps (after a space, `/`, `-`, `:`
   * or `.` first) instead of being cut, the chip grows in height and is
   * never wider than this many pixels. Meant for a label with an optional
   * cross; a target dot or a note is not drawn.
   */
  wrapWithin?: number;
}

/** `PADDING_X` (SPACE_3) and `HEIGHT` (CONTROL_SM) of chip.rs, and the SPACE_2 gap. */
const PADDING_X = 8;
const HEIGHT = 24;
const GAP = 6;

/**
 * `Chip` (chip.rs): one-line label HEIGHT (24) high on surface-raised,
 * radius-sm, padding 0 PADDING_X (8), parts SPACE_2 (6) apart, small text;
 * cut at its edge, never wrapped, unless `wrapWithin` is set.
 */
export function Chip({ label, target, note, mono = false, clearLabel, clearHovered = false, wrapWithin }: ChipProps) {
  const clear =
    clearLabel !== undefined ? (
      <IconButton icon="cross" label={clearLabel} size="small" hoverBackground={false} hovered={clearHovered} />
    ) : null;

  if (wrapWithin !== undefined) {
    // What the label may use: the chip minus its padding and the cross.
    const labelWidth = Math.max(0, wrapWithin - 2 * PADDING_X - (clear ? GAP + HEIGHT : 0));

    return (
      <span className="otl-chip otl-chip--wrapped" style={{ maxWidth: wrapWithin }}>
        <span className="otl-chip__wrapped-label" style={{ maxWidth: labelWidth }}>
          <WrappedText value={label} fitText className={cx("otl-chip__label", mono && "is-mono")} />
        </span>
        {clear}
      </span>
    );
  }

  return (
    <span className="otl-chip">
      {target ? <TargetDot kind={target} /> : null}
      <span className={cx("otl-chip__label", mono && "is-mono")}>{label}</span>
      {note ? <span className="otl-chip__note">{note}</span> : null}
      {clear}
    </span>
  );
}
