import type { ReactNode } from "react";
import "./kit.css";

export interface HeadingRowProps {
  /** Before the heading, e.g. a logo (`lead`). */
  lead?: ReactNode;
  /** The heading, as wide as its content; it gives way (ends with "…") before an action is covered. */
  heading: ReactNode;
  /** At the right end, keeping their size, e.g. a row of buttons. */
  actions?: ReactNode;
  /** The least gap between the parts in px (`spacing`). Default 12 (`SPACE_4`). */
  gap?: number;
}

/**
 * `HeadingRow` (heading_row.rs): the lead, the heading and the actions on one
 * vertical centre, at least `spacing` (SPACE_4, 12) apart; the actions end
 * the line at the right edge and keep their size, the heading gets the room
 * the lead and the actions leave.
 */
export function HeadingRow({ lead, heading, actions, gap = 12 }: HeadingRowProps) {
  return (
    <div className="otl-heading-row" style={{ gap }}>
      {lead ? <span className="otl-heading-row__lead">{lead}</span> : null}
      <span className="otl-heading-row__heading">{heading}</span>
      {actions ? <span className="otl-heading-row__actions">{actions}</span> : null}
    </div>
  );
}
