import type { ReactNode } from "react";
import { Glyph } from "./Glyph";
import { cx } from "./cx";
import "./kit.css";

export interface PanelSectionProps {
  /** Heading, e.g. "Sessions". */
  title: string;
  /** Open: caret down and the body shown; closed: caret right, no body. */
  open?: boolean;
  /** Fills the height left in the panel and clips the body (`grow`). */
  grow?: boolean;
  /** Muted caption at the right of the title, e.g. the count of a closed section. */
  note?: string | number;
  /** Up to three header actions, e.g. a SplitButton. */
  actions?: ReactNode;
  /** Shown only while open. */
  children?: ReactNode;
}

/**
 * `PanelSection` (panel_section.rs): 8px padding, a 30px header (caret 11,
 * heading 14 semibold, padding 0 4 0 6) and the body 1px below it.
 */
export function PanelSection({ title, open = false, grow = false, note, actions, children }: PanelSectionProps) {
  return (
    <section className={cx("otl-panel-section", grow && "is-grow")}>
      <div className="otl-panel-section__header">
        <div className="otl-panel-section__toggle" role="button" aria-expanded={open}>
          <Glyph name={open ? "caret-open" : "caret-closed"} size={11} className="otl-panel-section__caret" />
          <span className="otl-panel-section__title">{title}</span>
          {note !== undefined ? <span className="otl-panel-section__note">{note}</span> : null}
        </div>
        {actions}
      </div>
      {open && children !== undefined ? <div className="otl-panel-section__body">{children}</div> : null}
    </section>
  );
}
