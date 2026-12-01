import { cx } from "./cx";
import "./kit.css";

export interface TagProps {
  /** Short text, e.g. "20 lines hidden". */
  label: string;
  /**
   * Height of the line the tag stands in. The tag leaves 2px free above and
   * below it and is at most 16px high: 16 in the 22px status line of a
   * terminal block, 12 in a 16px line. Default 22.
   */
  lineHeight?: number;
}

/** Free space above and below the tag in its line (`SPACE_Y`). */
const SPACE_Y = 2;
/** The highest the tag gets (`MAX_HEIGHT`). */
const MAX_HEIGHT = 16;

/** The height of the tag in a line `lineHeight` high (`tag_height`). */
function tagHeight(lineHeight: number): number {
  return Math.min(Math.max(lineHeight - 2 * SPACE_Y, 0), MAX_HEIGHT);
}

/** The tag of `label` in its line, in the muted or the warn tone (`toned`). */
function TonedTag({ label, lineHeight = 22, warn }: TagProps & { warn: boolean }) {
  const height = tagHeight(lineHeight);

  return (
    <span className="otl-tag-line" style={{ height: lineHeight }}>
      <span className={cx("otl-tag", warn && "is-warn")} style={{ height, lineHeight: `${height}px` }}>
        {label}
      </span>
    </span>
  );
}

/**
 * `tag` (tag.rs): caption text in text-muted on surface-raised, radius-xs,
 * padding 0 6, centered in its line. Not the search filters: those are
 * chips of a TagRow.
 */
export function Tag(props: TagProps) {
  return <TonedTag {...props} warn={false} />;
}

/**
 * `warn_tag` (tag.rs): a Tag in the warn tone, status-warn on a 16% wash of
 * it (`WARN_WASH`), for a label to weigh, such as "Community" on the page
 * of a plugin that only its author reviewed.
 */
export function WarnTag(props: TagProps) {
  return <TonedTag {...props} warn />;
}
