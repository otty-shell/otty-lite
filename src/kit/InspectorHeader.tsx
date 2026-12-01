import type { ReactNode } from "react";
import "./kit.css";

export interface InspectorHeaderProps {
  /** Name of the inspected item, e.g. "kind-registry"; mono, wraps at any character. */
  title: string;
  /** Under the title, e.g. a wrapping StatusBadge. */
  status?: ReactNode;
  /** Small buttons, e.g. IconButtons; the row wraps when it is full. */
  actions?: ReactNode;
  /** Muted line under the buttons, such as why one is disabled. */
  hint?: string;
}

/**
 * `InspectorHeader` (inspector_header.rs): a 14px mono title in
 * text-strong, the status line, a wrapping row of buttons 6px apart and a
 * small muted hint, 4px apart.
 */
export function InspectorHeader({ title, status, actions, hint }: InspectorHeaderProps) {
  return (
    <div className="otl-inspector-header">
      <div className="otl-inspector-header__title">{title}</div>
      {status ?? null}
      {actions ? <div className="otl-inspector-header__actions">{actions}</div> : null}
      {hint ? <div className="otl-inspector-header__hint">{hint}</div> : null}
    </div>
  );
}
