import type { ReactNode } from "react";
import { IconButton } from "./IconButton";
import "./kit.css";

export interface DialogProps {
  title: string;
  /** Width of the card, padding included: `size::DIALOG` (420) by default, "wide" for `size::DIALOG_WIDE` (640). */
  width?: "dialog" | "wide" | number;
  /** The title ends with a close cross; this is its tooltip, e.g. "Close" (`on_close`). */
  closeLabel?: string;
  /** Pointer over the close cross. */
  closeHovered?: boolean;
  /** Shown under the title. */
  children?: ReactNode;
  /** Buttons, right-aligned in one row, in order (`action`). */
  actions?: ReactNode;
  /** Draws the card alone, without the scrim around it, e.g. in the gallery. */
  bare?: boolean;
}

/**
 * `Dialog` (dialog.rs): a modal card centred over a dimmed window. The
 * title (HEADING 14px, regular, text-strong; with `on_close` the Medium
 * cross after it), the body and the actions row, SPACE_5 (16px) apart
 * (dialog_column.rs; the body takes the height left), on a
 * surface-overlay card with radius-lg, padding 16 and the popover shadow,
 * `size::DIALOG` 420px wide (DIALOG_WIDE 640) or less when the window is
 * narrower; the window under it on `scrim`, WINDOW_MARGIN (48px) around
 * the card.
 */
export function Dialog({ title, width = "dialog", closeLabel, closeHovered = false, children, actions, bare = false }: DialogProps) {
  const cardWidth = width === "dialog" ? "var(--dialog)" : width === "wide" ? "var(--dialog-wide)" : `${width}px`;
  const card = (
    <div className="otl-dialog" role="dialog" aria-modal="true" aria-label={title} style={{ width: cardWidth }}>
      <div className="otl-dialog__title-row">
        <div className="otl-dialog__title">{title}</div>
        {closeLabel ? <IconButton icon="cross" label={closeLabel} hovered={closeHovered} /> : null}
      </div>
      {children !== undefined ? <div className="otl-dialog__body">{children}</div> : null}
      {actions ? <div className="otl-dialog__actions">{actions}</div> : null}
    </div>
  );
  if (bare) return card;
  return <div className="otl-dialog-backdrop">{card}</div>;
}
