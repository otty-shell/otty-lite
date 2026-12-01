import { Glyph } from "./Glyph";
import { KeyValueEntryView } from "./KeyValueList";
import { WrappedText, type Value } from "./WrappedText";
import { cx } from "./cx";
import "./kit.css";

/** One row of a DataTree (`DataRow` in data_tree.rs). */
export type DataRow =
  /** A key and its value (text and links), indented by `depth` levels. */
  | { depth?: number; key: string; value: Value }
  /** A key without a value that titles the deeper rows after it; `link` makes the key a link. */
  | { depth?: number; key: string; heading: true; link?: boolean; hovered?: boolean };

/** A group (always open) or a section (with a caret) of a DataTree. */
export interface DataTreePart {
  title: string;
  /** A section: true open, false closed. Left out: a group, always open, without a caret. */
  open?: boolean;
  rows: DataRow[];
}

export interface DataTreeProps {
  parts: DataTreePart[];
  /** Each value under its key in every row; by default a row stacks when it is under 264px wide after its indent. */
  stacked?: boolean;
}

/** Indent of one level of rows (`LEVEL_INDENT`). */
const LEVEL_INDENT = 12;
/** The most a row is indented (`MAX_INDENT`). */
const MAX_INDENT = 4 * LEVEL_INDENT;

function RowView({ row, stacked }: { row: DataRow; stacked?: boolean }) {
  const indent = Math.min((row.depth ?? 0) * LEVEL_INDENT, MAX_INDENT);

  return (
    <div className="otl-data-tree__row" style={indent ? { paddingLeft: indent } : undefined}>
      <div className="otl-data-tree__room">
        {"heading" in row ? (
          row.link ? (
            // `heading_link`: a WrappedText of the key as one link, in the UI font.
            <WrappedText value={[{ text: row.key, link: true, hovered: row.hovered }]} className="otl-data-tree__heading" />
          ) : (
            <span className="otl-data-tree__heading">{row.key}</span>
          )
        ) : (
          <KeyValueEntryView entry={{ key: row.key, value: row.value }} stacked={stacked} />
        )}
      </div>
    </div>
  );
}

/**
 * `DataTree` (data_tree.rs): groups and sections SPACE_4 (12) apart; a
 * `ROW` (30) title (HEADING 14 semibold, text-strong; a section adds an
 * 11px (`CARET_SIZE`) muted caret SPACE_2 (6) before it and toggles on a
 * press), then its rows SPACE_2 (6) apart. Rows follow the KeyValueList
 * rules and are indented `LEVEL_INDENT` (12) per level, at most `MAX_INDENT`
 * (48), each stacking by the width left after its indent; a row that only
 * titles deeper rows is 12.5px text-body wrapping at any character, or a
 * link (`heading_link`).
 */
export function DataTree({ parts, stacked }: DataTreeProps) {
  return (
    <div className="otl-data-tree">
      {parts.map((part, index) => {
        const isOpen = part.open ?? true;
        const isSection = part.open !== undefined;

        return (
          <div key={`${part.title} ${index}`} className="otl-data-tree__part">
            <div className={cx("otl-data-tree__title", isSection && "is-section")} role={isSection ? "button" : undefined} aria-expanded={isSection ? isOpen : undefined}>
              {isSection ? <Glyph name={isOpen ? "caret-open" : "caret-closed"} size={11} className="otl-data-tree__caret" /> : null}
              <span>{part.title}</span>
            </div>
            {isOpen ? part.rows.map((row, rowIndex) => <RowView key={rowIndex} row={row} stacked={stacked} />) : null}
          </div>
        );
      })}
    </div>
  );
}
