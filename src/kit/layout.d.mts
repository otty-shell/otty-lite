/**
 * The height a DataTable needs to show its header and `rows` body rows with
 * no vertical scroll, each row ending with its 1px rule (`height_for_rows`
 * in data_table.rs).
 * @param {number} rows
 * @returns {number}
 */
export function tableHeightForRows(rows: number): number;
/**
 * @typedef {object} ToolbarFit
 * @property {number} fieldWidth Width of the field; 0 without a field.
 * @property {number} shown How many buttons show before the "⋯" button.
 */
/**
 * Width of `count` toolbar buttons side by side (`buttons_width` in toolbar.rs).
 * @param {number} count
 * @returns {number}
 */
export function toolbarButtonsWidth(count: number): number;
/**
 * How a toolbar `width` wide holds a field with the width range `field`
 * (null without a field) and `count` buttons (`fit` in toolbar.rs): every
 * button shows while the field can keep its smallest width; otherwise as
 * many show as fit next to the "⋯" button and the smallest field, and the
 * field takes the rest up to its largest width.
 * @param {number} width
 * @param {{ min: number, max: number } | null} field
 * @param {number} count
 * @returns {ToolbarFit}
 */
export function toolbarFit(width: number, field: {
    min: number;
    max: number;
} | null, count: number): ToolbarFit;
/**
 * @typedef {object} TableColumnWidth
 * @property {number} share Part of the table width.
 * @property {number} [minWidth] Width it never goes below, side padding included.
 */
/**
 * Least width `columns` can have: the sum of their minimums (`minimum_width`
 * in data_table.rs).
 * @param {readonly TableColumnWidth[]} columns
 * @returns {number}
 */
export function tableMinimumWidth(columns: readonly TableColumnWidth[]): number;
/**
 * Splits `available` width between `columns` by their shares; a column whose
 * share is below its minimum keeps the minimum and the others share the rest
 * (`column_widths` in data_table.rs). When even the minimums do not fit,
 * every column is its minimum and a column with no minimum is 0 wide.
 * @param {readonly TableColumnWidth[]} columns
 * @param {number} available
 * @returns {number[]}
 */
export function tableColumnWidths(columns: readonly TableColumnWidth[], available: number): number[];
/**
 * Splits `text` into pieces that each end with a break character (the last
 * piece may not), so a renderer can offer a line break after each piece
 * (`<wbr>`), the way `WrappedText` breaks after a space, `/`, `-`, `:` or `.`.
 * @param {string} text
 * @returns {string[]}
 */
export function breakPieces(text: string): string[];
/**
 * Splits `text` into pieces by the matched `ranges` (character offsets, end
 * exclusive), each piece marked as matched or not (`title_pieces` in
 * match_pieces.rs, on character offsets instead of bytes).
 * @param {string} text
 * @param {ReadonlyArray<readonly [number, number]>} ranges
 * @returns {Array<{ text: string, isMatch: boolean }>}
 */
export function matchPieces(text: string, ranges: ReadonlyArray<readonly [number, number]>): Array<{
    text: string;
    isMatch: boolean;
}>;
/**
 * Character ranges of `text` that match `query` as the letters of the query
 * in order, ignoring case, each run of neighbouring letters one range. An
 * approximation of the fuzzy ranking of tag_search.rs (`frizbee`) that is
 * enough to mark the matched part of a suggestion in a Scene; null when the
 * letters are not all there.
 * @param {string} text
 * @param {string} query
 * @returns {Array<[number, number]> | null}
 */
export function subsequenceRanges(text: string, query: string): Array<[number, number]> | null;
/**
 * The top-left corner of a context menu `menuWidth` by `menuHeight` near the
 * `cursor` (`anchor_position` in geometry.rs): right of and under it when
 * there is room, flipped to the left or up when there is not, and always at
 * least `margin` inside `area`.
 * @param {{ x: number, y: number }} cursor
 * @param {{ width: number, height: number }} area
 * @param {number} menuWidth
 * @param {number} menuHeight
 * @param {number} margin
 * @returns {{ x: number, y: number }}
 */
export function anchorPosition(cursor: {
    x: number;
    y: number;
}, area: {
    width: number;
    height: number;
}, menuWidth: number, menuHeight: number, margin: number): {
    x: number;
    y: number;
};
/**
 * The height of each section of a side panel, top to bottom, when they share
 * `available` height (`share_panel_height` in panel_height.rs). A closed
 * section takes its header; open sections take their content while all
 * fits, else an equal share of the free height each, a section whose content
 * is smaller than its share keeping only its content and leaving the rest
 * to the others. With 400 px and two 40 px headers, bodies 600 and 100: the
 * second keeps 100, the first gets 220.
 * @param {number} available
 * @param {ReadonlyArray<{ header: number, content: number, open: boolean }>} sections
 * @returns {number[]}
 */
export function sharePanelHeight(available: number, sections: ReadonlyArray<{
    header: number;
    content: number;
    open: boolean;
}>): number[];
/**
 * The entries of a command palette that match `query`, in the order the
 * palette lists them (`PaletteList::set_query` in palette_list.rs): group by
 * group, in the order each group first appears; inside a group in the given
 * order. Case is ignored and the query is looked for inside the title or the
 * detail; a query of only spaces matches everything.
 * @param {readonly PaletteEntry[]} entries
 * @param {string} query
 * @returns {PaletteMatch[]}
 */
export function paletteMatches(entries: readonly PaletteEntry[], query: string): PaletteMatch[];
/** Width of a toolbar button, a medium IconButton (`size::CONTROL_MD`). */
export const TOOLBAR_BUTTON: 28;
/** Gap between toolbar buttons (`spacing::SPACE_2`). */
export const TOOLBAR_BUTTON_GAP: 6;
/** Smallest gap between the field and the first button (`spacing::SPACE_4`). */
export const TOOLBAR_FIELD_GAP: 12;
/** Smallest width of the search field of a toolbar over a table (`size::TABLE_SEARCH_MIN`, `--table-search-min`). */
export const TABLE_SEARCH_MIN: 140;
/** Width of the search field of a toolbar over a table when there is room (`size::TABLE_SEARCH_MAX`, `--table-search-max`). */
export const TABLE_SEARCH_MAX: 320;
/** Height of a table header row (`size::TABLE_HEADER`). */
export const TABLE_HEADER: 32;
/** Height of a table body row (`size::TABLE_ROW`). */
export const TABLE_ROW: 34;
/** Thickness of the rule under the header and under each row (`size::LINE`). */
export const TABLE_LINE: 1;
/** Characters after which a wrapped value may break (`BREAK_AFTER` in wrapped_text.rs). */
export const BREAK_AFTER: readonly string[];
export type ToolbarFit = {
    /**
     * Width of the field; 0 without a field.
     */
    fieldWidth: number;
    /**
     * How many buttons show before the "⋯" button.
     */
    shown: number;
};
export type TableColumnWidth = {
    /**
     * Part of the table width.
     */
    share: number;
    /**
     * Width it never goes below, side padding included.
     */
    minWidth?: number | undefined;
};
export type PaletteEntry = {
    /**
     * Name of the group the entry is listed under.
     */
    group: string;
    /**
     * Main text of the entry.
     */
    title: string;
    /**
     * Muted text after the title; the query is matched against it too.
     */
    detail?: string | undefined;
};
export type PaletteMatch = {
    /**
     * Position of the entry in the given list.
     */
    index: number;
    /**
     * Character ranges of its title that match; empty when only the detail matches.
     */
    ranges: Array<[number, number]>;
};
