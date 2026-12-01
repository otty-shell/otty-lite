import { Tooltip } from "./Tooltip";
import { cx } from "./cx";
import "./kit.css";

export interface OptionCardProps {
  label: string;
  /** The line under the label that explains the option. */
  line?: string;
  /** The picked option of its choice: the mark filled and the border in accent. */
  picked?: boolean;
  /** `disabled_reason`: the option is off, faded, and says why in a tooltip. */
  disabledReason?: string;
  /** `on_press`: the pointer is a hand over the option. */
  pressable?: boolean;
  /** Shows the tooltip of an option that is off, as while the pointer is over it. */
  tooltipOpen?: boolean;
}

/**
 * `OptionCard` (option_card.rs): one way to do something, as wide as its
 * room: a 1px border in `line` (`accent` when picked) with radius-sm and
 * padding 8, the round 12px mark (`MARK_SIZE`, filled with accent when
 * picked) and, 8 after it at the top, the label in SMALL text-strong with
 * the line in SMALL text-muted 4 under it. An option that is off has its
 * texts in text-faint, is never shown picked and says why in the kit's
 * tooltip. Stack the options of one choice in a column.
 */
export function OptionCard({ label, line, picked = false, disabledReason, pressable = false, tooltipOpen = false }: OptionCardProps) {
  const isOff = disabledReason !== undefined;
  const isPicked = picked && !isOff;
  const card = (
    <span
      className={cx("otl-option-card", isPicked && "is-picked", isOff && "is-off", pressable && !isOff && "is-pressable")}
      role="radio"
      aria-checked={isPicked}
      aria-disabled={isOff || undefined}
    >
      <span className="otl-option-card__mark" aria-hidden />
      <span className="otl-option-card__words">
        <span className="otl-option-card__label">{label}</span>
        {line !== undefined ? <span className="otl-option-card__line">{line}</span> : null}
      </span>
    </span>
  );

  if (!isOff) return card;
  return (
    <span className="otl-option-card__anchor">
      <Tooltip label={disabledReason} open={tooltipOpen}>
        {card}
      </Tooltip>
    </span>
  );
}
