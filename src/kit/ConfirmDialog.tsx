import type { ReactNode } from "react";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import "./kit.css";

export interface ConfirmDialogProps {
  /** The question, such as "Remove container web-1?". */
  title: string;
  /** The muted line under it that says what goes and what stays. */
  text: string;
  /** More lines after the text, in its look (`line`). */
  lines?: string[];
  /** A line in the error color after the lines, such as why the last try failed (`error`). */
  error?: string;
  /** Something under the lines, such as a Switch "Stop it first" (`option`). */
  option?: ReactNode;
  /** Cancel's label; with it the dialog has Cancel and the close cross (`on_cancel`). */
  cancelLabel?: string;
  /** The tooltip of the close cross. */
  closeLabel?: string;
  /** The action's label, such as "Remove" or "Delete" (`confirm`). */
  confirmLabel: string;
  /** No `on_confirm`: the action is off, such as while the removal runs. */
  confirmDisabled?: boolean;
  /** Part under the pointer. */
  hovered?: "cancel" | "confirm" | "close";
  /** Draws the card alone, without the scrim around it. */
  bare?: boolean;
}

/**
 * `ConfirmDialog` (confirm_dialog.rs): a Dialog that asks before something
 * goes for good: the question as its title, the muted text and lines and
 * the error line (`small_text`) SPACE_2 apart, the option SPACE_4 under
 * them; then a Ghost Cancel and the action in the Danger look.
 */
export function ConfirmDialog({
  title,
  text,
  lines = [],
  error,
  option,
  cancelLabel,
  closeLabel = "Close",
  confirmLabel,
  confirmDisabled = false,
  hovered,
  bare,
}: ConfirmDialogProps) {
  const hasCancel = cancelLabel !== undefined;
  return (
    <Dialog
      title={title}
      closeLabel={hasCancel ? closeLabel : undefined}
      closeHovered={hovered === "close"}
      bare={bare}
      actions={
        <>
          {hasCancel ? <Button label={cancelLabel} kind="ghost" hovered={hovered === "cancel"} /> : null}
          <Button label={confirmLabel} kind="danger" disabled={confirmDisabled} hovered={hovered === "confirm"} />
        </>
      }
    >
      <div className="otl-confirm-dialog__body">
        <div className="otl-confirm-dialog__lines">
          {[text, ...lines].map((line, index) => (
            <span key={index} className="otl-confirm-dialog__line">
              {line}
            </span>
          ))}
          {error !== undefined ? <span className="otl-confirm-dialog__line is-error">{error}</span> : null}
        </div>
        {option}
      </div>
    </Dialog>
  );
}
