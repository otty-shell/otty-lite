import type { ReactNode } from "react";
import "./kit.css";

export interface FormSectionProps {
  title: string;
  children: ReactNode;
}

/** `FormSection` (form_section.rs): the HEADING-size (14px) semibold title in text-strong and its fields, all SPACE_4 (12px) apart. */
export function FormSection({ title, children }: FormSectionProps) {
  return (
    <section className="otl-form-section">
      <h3 className="otl-form-section__title">{title}</h3>
      {children}
    </section>
  );
}

export interface FormPageProps {
  /** The title and the muted line under it, before the first section (`heading`). */
  heading?: { title: string; subtitle: string };
  /** The sections, SPACE_6 (24px) apart. */
  children: ReactNode;
  /** The footer bar's content, e.g. a hint or a progress line and the buttons, at the right of the form column. */
  footer?: ReactNode;
  /** How far the sections are scrolled, in px. */
  scroll?: number;
}

/**
 * `FormPage` (form_page.rs): the heading (TITLE 20px semibold text-strong,
 * the small muted subtitle SPACE_1 under it) and the sections, SPACE_6 apart,
 * in a column at most `--form` (720px) wide, centred, with SPACE_7 (36px)
 * padding; with a footer, a line and the footer bar (FOOTER_BAR_HEIGHT 60
 * with the line, padding SPACE_3 SPACE_7) that holds it at the right of the
 * same column.
 */
export function FormPage({ heading, children, footer, scroll = 0 }: FormPageProps) {
  return (
    <div className="otl-form-page">
      <div className="otl-form-page__body">
        <div className="otl-form-page__sections" style={scroll ? { transform: `translateY(${-scroll}px)` } : undefined}>
          {heading ? (
            <div className="otl-form-page__heading">
              <div className="otl-form-page__title">{heading.title}</div>
              <div className="otl-form-page__subtitle">{heading.subtitle}</div>
            </div>
          ) : null}
          {children}
        </div>
      </div>
      {footer ? (
        <div className="otl-form-page__footer">
          <div className="otl-form-page__footer-column">{footer}</div>
        </div>
      ) : null}
    </div>
  );
}
