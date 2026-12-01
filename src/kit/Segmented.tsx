import { FieldLabel } from "./TextField";
import { cx } from "./cx";
import "./kit.css";

export interface SegmentedProps {
  /** Two to four short options. */
  options: string[];
  selected: string;
  /** Options that cannot be picked: their text faded (`disabled`). */
  disabled?: string[];
  /** Option under the pointer: its text turns text-strong. */
  hovered?: string;
  /** Shown above the row, as a TextField's label (`label`). */
  label?: string;
  /** The muted line under the row, as a TextField's hint (`hint`). */
  hint?: string;
}

/**
 * `Segmented` (segmented.rs): a surface-chrome frame (FRAME_PADDING 3,
 * radius-md) of 28px segments 2px apart (12.5px text in text-muted,
 * padding 0 12); the selected one a surface-overlay card with a 1px `line`
 * border, its text text-strong; a disabled one faded. With a label or a
 * hint it sits in the TextField chrome (field_chrome.rs `labelled`).
 */
export function Segmented({ options, selected, disabled = [], hovered, label = "", hint }: SegmentedProps) {
  const row = (
    <div className="otl-segmented" role="radiogroup" aria-label={label || undefined}>
      {options.map((option) => (
        <span
          key={option}
          className={cx("otl-segmented__segment", option === selected && "is-selected", disabled.includes(option) && "is-disabled", hovered === option && "is-hovered")}
          role="radio"
          aria-checked={option === selected}
          aria-disabled={disabled.includes(option) || undefined}
          data-segment={option}
        >
          {option}
        </span>
      ))}
    </div>
  );
  if (!label && hint === undefined) return row;
  return (
    <FieldLabel label={label} hint={hint}>
      {row}
    </FieldLabel>
  );
}
