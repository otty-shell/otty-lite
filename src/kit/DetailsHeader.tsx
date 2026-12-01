import type { ReactNode } from "react";
import { HeadingRow } from "./HeadingRow";
import { Tag, WarnTag } from "./Tag";
import { Tooltip } from "./Tooltip";
import "./kit.css";

/** The tag after the title of a DetailsHeader (`tag`, `warn_tag`, `tag_tooltip`). */
export interface DetailsHeaderTag {
  label: string;
  /** In the warn tone: status-warn on a faint wash of it, e.g. "Community" (`warn_tag`). */
  warn?: boolean;
  /** Shown while the pointer is over the tag (`tag_tooltip`). */
  tooltip?: string;
  /** Shows the tooltip under the tag. */
  tooltipOpen?: boolean;
}

export interface DetailsHeaderProps {
  /** The icon before the title, usually `ICON_EDGE` (26) wide. */
  icon: ReactNode;
  title: string;
  /** Muted text right after the title, such as a version (`note`). */
  note?: string;
  tag?: DetailsHeaderTag;
  /** At the right end, e.g. a row of IconButtons (`actions`). */
  actions?: ReactNode;
}

/** Edge of the icon before the title (`ICON_EDGE`). */
export const DETAILS_ICON_EDGE = 26;

/**
 * `DetailsHeader` (details_header.rs): the header of a DetailsPage, a
 * HeadingRow with SPACE_4 (12) gaps: the icon, then the title (TITLE 20px
 * semibold, text-strong, ending with "…" when the line is too narrow), the
 * muted BODY 13px note and the tag in a CONTROL_MD (28) line, `TITLE_GAP`
 * (SPACE_2, 6) apart, then the actions at the right end, all on one
 * vertical centre. The note, the tag and the actions stay whole.
 */
export function DetailsHeader({ icon, title, note, tag, actions }: DetailsHeaderProps) {
  let tagView: ReactNode = null;
  if (tag) {
    const view = (
      <span className="otl-details-header__tag">
        {tag.warn ? <WarnTag label={tag.label} lineHeight={28} /> : <Tag label={tag.label} lineHeight={28} />}
      </span>
    );
    tagView = tag.tooltip ? (
      <Tooltip label={tag.tooltip} open={tag.tooltipOpen}>
        {view}
      </Tooltip>
    ) : (
      view
    );
  }

  return (
    <HeadingRow
      gap={12}
      lead={icon}
      heading={
        <span className="otl-details-header__heading">
          <span className="otl-details-header__title">{title}</span>
          {note ? <span className="otl-details-header__note">{note}</span> : null}
          {tagView}
        </span>
      }
      actions={actions ?? <span />}
    />
  );
}
