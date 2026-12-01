import type { CSSProperties, ReactNode } from "react";
import { Glyph, type KitIcon } from "./Glyph";
import { StatusBadge, type StatusTone } from "./StatusBadge";
import { Tooltip } from "./Tooltip";
import { tableMinimumWidth } from "./layout.mjs";
import { cx } from "./cx";
import "./kit.css";

/** `ColumnAlign` (data_table.rs): start for text, end for numbers. */
export type ColumnAlign = "start" | "end";
/** `SortDirection`: up arrow ascending, down arrow descending. */
export type SortDirection = "ascending" | "descending";

/** A column of a DataTable (`TableColumn`). */
export interface TableColumn {
  title: string;
  /** Part of the table width: share 2 is twice as wide as share 1. */
  share: number;
  /** Width in px it never goes below, side padding included; when the minimums do not fit the table scrolls sideways. */
  minWidth?: number;
  align?: ColumnAlign;
  /** The title is a button that sorts (surface-header under the pointer). */
  sortable?: boolean;
}

/** One piece of a parts cell (`CellPart`): muted mono text or an accent link. */
export interface CellPart {
  text: string;
  link?: boolean;
  /** Pointer over the link: underlined. */
  hovered?: boolean;
}

/** One cell of a DataTable row (`TableCell`); long text ends with "…". */
export type TableCell = (
  /** Body text in the UI font. */
  | { kind: "plain"; text: string }
  /** Body text in the mono font: names, IDs. */
  | { kind: "mono"; text: string }
  /** Muted mono text: images, ports, drivers. */
  | { kind: "muted-mono"; text: string }
  /** Muted UI text: ages. */
  | { kind: "muted"; text: string }
  /** Mono number, always right-aligned. */
  | { kind: "number"; text: string }
  /** StatusBadge: dot and state word in a tone. */
  | { kind: "badge"; label: string; tone: StatusTone }
  /** Accent text in the UI font, underlined under the pointer. */
  | { kind: "link"; text: string; hovered?: boolean }
  /** A 14px icon in the body color (`CELL_ICON`), then a link 6px after it: a profile with the icon of its agent. */
  | { kind: "icon-link"; icon: KitIcon; text: string; hovered?: boolean }
  /** Links with text between them on one line in the mono font, cut at the cell edge. */
  | { kind: "parts"; parts: CellPart[] }
) & {
  /** Tooltip of the cell (`TableCell::with_tooltip`). */
  tooltip?: string;
  tooltipOpen?: boolean;
};

/** Builders named as the `TableCell` constructors. */
export const cell = {
  plain: (text: string): TableCell => ({ kind: "plain", text }),
  mono: (text: string): TableCell => ({ kind: "mono", text }),
  mutedMono: (text: string): TableCell => ({ kind: "muted-mono", text }),
  muted: (text: string): TableCell => ({ kind: "muted", text }),
  number: (text: string): TableCell => ({ kind: "number", text }),
  badge: (label: string, tone: StatusTone): TableCell => ({ kind: "badge", label, tone }),
  link: (text: string): TableCell => ({ kind: "link", text }),
  iconLink: (icon: KitIcon, text: string): TableCell => ({ kind: "icon-link", icon, text }),
  parts: (parts: CellPart[]): TableCell => ({ kind: "parts", parts }),
};

/** A body row: its cells in column order; `menu: false` leaves out the "⋯" button (`row_without_menu`). */
export interface TableRow {
  cells: TableCell[];
  menu?: boolean;
}

export interface DataTableProps {
  columns: TableColumn[];
  rows: TableRow[];
  /** The sorted column and its arrow. */
  sort?: { column: number; direction: SortDirection };
  /** Index of the selected row: surface-selected, text cells text-strong. */
  selected?: number;
  /** Index of the row under the pointer: surface-header. */
  hovered?: number;
  /** Index of the sortable title under the pointer: surface-header. */
  hoveredHeader?: number;
  /** Adds the "⋯" column; the label is its tooltip, e.g. "More actions" (`on_row_menu`). */
  rowMenuLabel?: string;
  /** Row whose "⋯" is under the pointer: the dots turn text-strong. */
  menuHovered?: number;
  /** Row whose "⋯" shows its tooltip. */
  menuTooltip?: number;
  /** Shown in one row under the header when there are no rows, e.g. "No containers". */
  emptyMessage?: string;
}

/** Width of the "⋯" column: the 24px button and 6px on each side (`MENU_COLUMN_WIDTH`). */
const MENU_COLUMN_WIDTH = 24 + 2 * 6;
/** Edge of the sort arrow (`SORT_ARROW`). */
const SORT_ARROW = 12;
/** Edge of the icon of an icon-link cell (`CELL_ICON`). */
const CELL_ICON = 14;
/** Edge of the "⋯" dots (`MENU_ICON`). */
const MENU_ICON = 16;

function columnStyle(column: TableColumn): CSSProperties {
  return { flex: `${column.share} 1 0px`, minWidth: column.minWidth ?? 0 };
}

function CellContent({ value }: { value: TableCell }): ReactNode {
  switch (value.kind) {
    case "plain":
    case "mono":
    case "muted-mono":
    case "muted":
    case "number":
      return <span className={cx("otl-data-table__text", `is-${value.kind}`)}>{value.text}</span>;
    case "badge":
      return <StatusBadge label={value.label} tone={value.tone} />;
    case "link":
      return <span className={cx("otl-data-table__text otl-link", value.hovered && "is-hovered")}>{value.text}</span>;
    case "icon-link":
      return (
        <span className="otl-data-table__icon-link">
          <Glyph name={value.icon} size={CELL_ICON} className="otl-data-table__cell-icon" />
          <span className={cx("otl-data-table__text otl-link", value.hovered && "is-hovered")}>{value.text}</span>
        </span>
      );
    case "parts":
      return (
        <span className="otl-data-table__parts">
          {value.parts.map((part, index) => (
            <span
              key={index}
              className={cx(part.link ? "otl-link" : "is-part-text", part.link && part.hovered && "is-hovered")}
              data-part-index={index}
            >
              {part.text}
            </span>
          ))}
        </span>
      );
  }
}

function Cell({ value, column }: { value: TableCell | undefined; column: TableColumn }) {
  const align = value?.kind === "number" ? "end" : (column.align ?? "start");
  let content: ReactNode = value ? <CellContent value={value} /> : null;
  if (value?.tooltip) {
    content = (
      <Tooltip label={value.tooltip} open={value.tooltipOpen}>
        {content}
      </Tooltip>
    );
  }

  return (
    <div className={cx("otl-data-table__cell", align === "end" && "is-end")} style={columnStyle(column)}>
      {content}
    </div>
  );
}

function HeaderCell({ column, index, direction, hovered }: { column: TableColumn; index: number; direction?: SortDirection; hovered: boolean }) {
  const isEnd = column.align === "end";
  const arrow = direction ? <Glyph name={direction === "ascending" ? "sort-up" : "sort-down"} size={SORT_ARROW} className="otl-data-table__arrow" /> : null;

  return (
    <div
      className={cx("otl-data-table__cell otl-data-table__title", isEnd && "is-end", direction && "is-sorted", hovered && column.sortable && "is-hovered")}
      style={columnStyle(column)}
      role="columnheader"
      aria-sort={direction}
      data-column-index={index}
    >
      {isEnd ? arrow : null}
      <span className="otl-data-table__title-text">{column.title}</span>
      {isEnd ? null : arrow}
    </div>
  );
}

function MenuButton({ label, hovered, tooltipOpen }: { label: string; hovered: boolean; tooltipOpen: boolean }) {
  return (
    <div className="otl-data-table__menu">
      <Tooltip label={label} open={tooltipOpen}>
        <span className={cx("otl-data-table__menu-button", hovered && "is-hovered")} role="button" aria-label={label}>
          <Glyph name="dots" size={MENU_ICON} />
        </span>
      </Tooltip>
    </div>
  );
}

/**
 * `DataTable` (data_table.rs): a 32px header row (12px medium titles in
 * text-muted; the sorted one text-body with a 12px arrow 4px after it, or
 * before it in a right-aligned column) over a `line` rule, then 34px rows
 * each over a surface-raised rule, on surface-canvas. Cells have 12px side
 * padding, 12.5px text cut with "…". With no rows the empty message is one
 * such row: muted 12.5px text at the cell padding over the same rule
 * (`empty_view`). Columns share the width by their shares and never go
 * below their minimums; when the minimums do not fit, the table is wider
 * than its frame and is cut at the right, as the Rust table scrolled to its
 * start (its thin sideways scrollbar is not drawn).
 */
export function DataTable({
  columns,
  rows,
  sort,
  selected,
  hovered,
  hoveredHeader,
  rowMenuLabel,
  menuHovered,
  menuTooltip,
  emptyMessage,
}: DataTableProps) {
  const hasMenu = rowMenuLabel !== undefined;
  const menuWidth = hasMenu ? MENU_COLUMN_WIDTH : 0;
  const minimum = tableMinimumWidth(columns) + menuWidth;

  return (
    <div className="otl-data-table" role="table">
      <div className="otl-data-table__content" style={{ minWidth: minimum }}>
        <div className="otl-data-table__header" role="row">
          {columns.map((column, index) => (
            <HeaderCell
              key={`${column.title} ${index}`}
              column={column}
              index={index}
              direction={sort?.column === index ? sort.direction : undefined}
              hovered={hoveredHeader === index}
            />
          ))}
          {hasMenu ? <div className="otl-data-table__menu" /> : null}
        </div>
        <div className="otl-data-table__rule is-header" />
        <div className="otl-data-table__body">
          {rows.length === 0 && emptyMessage !== undefined ? (
            <div className="otl-data-table__row-frame">
              <div className="otl-data-table__empty">
                <span className="otl-data-table__text is-muted">{emptyMessage}</span>
              </div>
              <div className="otl-data-table__rule" />
            </div>
          ) : null}
          {rows.map((row, rowIndex) => {
            const isSelected = selected === rowIndex;
            return (
              <div key={rowIndex} className="otl-data-table__row-frame">
                <div
                  className={cx("otl-data-table__row", isSelected && "is-selected", hovered === rowIndex && "is-hovered")}
                  role="row"
                  aria-selected={isSelected}
                  data-row-index={rowIndex}
                >
                  {columns.map((column, index) => (
                    <Cell key={index} value={row.cells[index]} column={column} />
                  ))}
                  {hasMenu ? (
                    row.menu === false ? (
                      <div className="otl-data-table__menu" />
                    ) : (
                      <MenuButton label={rowMenuLabel} hovered={menuHovered === rowIndex} tooltipOpen={menuTooltip === rowIndex} />
                    )
                  ) : null}
                </div>
                <div className="otl-data-table__rule" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
