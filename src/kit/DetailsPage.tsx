import type { ReactNode } from "react";
import "./kit.css";

export interface DetailsPageProps {
  /** At the top, e.g. a DetailsHeader. */
  header: ReactNode;
  /** Under the header, e.g. a column of cards. */
  body: ReactNode;
}

/**
 * `DetailsPage` (details_page.rs): the page of one thing, such as a profile
 * or a plugin: its header over its body, `GAP` (20) apart, in one column as
 * wide as the room and at most `size::FORM` (720), centred left and right,
 * starting at the top; padding SPACE_5 (16) above and below and `PADDING_X`
 * (20) at the sides. It fills the height it gets.
 */
export function DetailsPage({ header, body }: DetailsPageProps) {
  return (
    <div className="otl-details-page">
      <div className="otl-details-page__column">
        {header}
        {body}
      </div>
    </div>
  );
}
