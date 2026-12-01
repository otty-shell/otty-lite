import type { KitIcon } from "./Glyph";
import { IconButton } from "./IconButton";
import "./kit.css";

export interface CommandBoxProps {
  /** The shell command, on one line. */
  command: string;
  /** Tooltip of the copy button, e.g. "Copy". */
  copyLabel: string;
  /** The icon of the copy button. Default "copy". */
  copyIcon?: KitIcon;
  /** Pointer over the copy button. */
  copyHovered?: boolean;
  /** Shows the tooltip of the copy button. */
  copyTooltipOpen?: boolean;
  /** No `on_copy` message: the copy button is faded. */
  copyDisabled?: boolean;
}

/**
 * `CommandBox` (command_box.rs): a command the user can read and copy, on
 * surface-chrome with radius-sm, padding 6 6 6 12 (`PADDING_OTHER`,
 * `PADDING_LEFT`), as wide as its room and one line high (36px) whatever
 * the command: the command in mono at LABEL size (12.5, `COMMAND_SIZE`),
 * text-strong, centered in a 24px line (`CONTROL_SM`), then 6 apart the
 * small copy IconButton. A command that does not fit scrolls sideways and
 * is never wrapped or shortened.
 */
export function CommandBox({
  command,
  copyLabel,
  copyIcon = "copy",
  copyHovered = false,
  copyTooltipOpen = false,
  copyDisabled = false,
}: CommandBoxProps) {
  return (
    <div className="otl-command-box">
      <div className="otl-command-box__line">
        <code className="otl-command-box__command">{command}</code>
      </div>
      <IconButton
        icon={copyIcon}
        label={copyLabel}
        size="small"
        hovered={copyHovered}
        tooltipOpen={copyTooltipOpen}
        disabled={copyDisabled}
      />
    </div>
  );
}
