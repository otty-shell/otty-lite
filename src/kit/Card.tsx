import type { ReactNode } from "react";
import { cx } from "./cx";
import "./kit.css";

/** `CardTone` (card.rs): a part of a page, or something the user has to do. */
export type CardTone = "default" | "warning";

export interface CardProps {
  /** The body under the title row. */
  children: ReactNode;
  /** The title at the top, HEADING 14/20 semibold in text-strong. */
  title?: string;
  /** The line under the title, usually muted small text such as when the numbers were read. */
  line?: ReactNode;
  /** The element at the right end of the title row, at its top: a period picker or a button. */
  trailing?: ReactNode;
  /** Default "default". */
  tone?: CardTone;
}

/**
 * `Card` (card.rs): a part of a page on `surface-card` with a 1px
 * `line-soft` border and `radius-lg` corners, padding 12 16 16 (`PADDING`),
 * text-body. The title row (the title, the muted line `LINE_GAP` 4 under it,
 * the trailing element `TRAILING_GAP` 12 after it) sits `HEAD_GAP` 12 above
 * the body. A warning card is tinted with 8% of `status-warn`
 * (`WARN_WASH`), its border 45% (`WARN_BORDER_ALPHA`), and puts a
 * `status-warn` dot `DOT_GAP` 8 before its title. It fills the width it
 * gets; stack cards 16 apart (`spacing::SPACE_5`).
 */
export function Card({ children, title, line, trailing, tone = "default" }: CardProps) {
  const hasHead = title !== undefined || line !== undefined || trailing !== undefined;

  return (
    <section className={cx("otl-card", `otl-card--${tone}`)}>
      {hasHead ? (
        <div className="otl-card__head">
          <div className="otl-card__lines">
            {title !== undefined ? (
              <div className="otl-card__title-row">
                {tone === "warning" ? <span className="otl-card__dot" aria-hidden /> : null}
                <span className="otl-card__title">{title}</span>
              </div>
            ) : null}
            {line}
          </div>
          {trailing}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export interface CardRuleProps {
  /** The tone of the card the rule is in. Default "default". */
  tone?: CardTone;
}

/**
 * `card::rule` (card.rs): the 1px rule that splits the rows inside the body
 * of a card, as wide as the body: `line-soft` in a default card, 28% of
 * `status-warn` (`WARN_RULE_ALPHA`) in a warning card.
 */
export function CardRule({ tone = "default" }: CardRuleProps) {
  return <div className={cx("otl-card-rule", `otl-card-rule--${tone}`)} role="separator" />;
}
