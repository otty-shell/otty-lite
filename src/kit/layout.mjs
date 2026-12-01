// Layout rules of the Lite Kit that the Rust widgets compute while laying
// out, ported as plain functions so a component can apply them to a known
// width and `node --test` can check them without a build.
//
// Plain ESM with JSDoc types, like src/terminal/sgr.mjs.

/** Width of a toolbar button, a medium IconButton (`size::CONTROL_MD`). */
export const TOOLBAR_BUTTON = 28;
/** Gap between toolbar buttons (`spacing::SPACE_2`). */
export const TOOLBAR_BUTTON_GAP = 6;
/** Smallest gap between the field and the first button (`spacing::SPACE_4`). */
export const TOOLBAR_FIELD_GAP = 12;
/** Smallest width of the search field of a toolbar over a table (`size::TABLE_SEARCH_MIN`, `--table-search-min`). */
export const TABLE_SEARCH_MIN = 140;
/** Width of the search field of a toolbar over a table when there is room (`size::TABLE_SEARCH_MAX`, `--table-search-max`). */
export const TABLE_SEARCH_MAX = 320;
/** Height of a table header row (`size::TABLE_HEADER`). */
export const TABLE_HEADER = 32;
/** Height of a table body row (`size::TABLE_ROW`). */
export const TABLE_ROW = 34;
/** Thickness of the rule under the header and under each row (`size::LINE`). */
export const TABLE_LINE = 1;

/**
 * The height a DataTable needs to show its header and `rows` body rows with
 * no vertical scroll, each row ending with its 1px rule (`height_for_rows`
 * in data_table.rs).
 * @param {number} rows
 * @returns {number}
 */
export function tableHeightForRows(rows) {
  return TABLE_HEADER + TABLE_LINE + rows * (TABLE_ROW + TABLE_LINE);
}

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
export function toolbarButtonsWidth(count) {
  return count <= 0 ? 0 : count * TOOLBAR_BUTTON + (count - 1) * TOOLBAR_BUTTON_GAP;
}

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
export function toolbarFit(width, field, count) {
  const fieldPart = field ? field.min + TOOLBAR_FIELD_GAP : 0;
  const fits = (/** @type {number} */ buttons) => fieldPart + toolbarButtonsWidth(buttons) <= width;

  let shown = count;
  if (!fits(count)) {
    shown = 0;
    for (let candidate = count - 1; candidate >= 0; candidate -= 1) {
      if (fits(candidate + 1)) {
        shown = candidate;
        break;
      }
    }
  }
  const drawn = shown < count ? shown + 1 : shown;
  const fieldWidth = field
    ? Math.max(0, Math.min(width - TOOLBAR_FIELD_GAP - toolbarButtonsWidth(drawn), field.max))
    : 0;

  return { fieldWidth, shown };
}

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
export function tableMinimumWidth(columns) {
  return columns.reduce((sum, column) => sum + (column.minWidth ?? 0), 0);
}

/**
 * Splits `available` width between `columns` by their shares; a column whose
 * share is below its minimum keeps the minimum and the others share the rest
 * (`column_widths` in data_table.rs). When even the minimums do not fit,
 * every column is its minimum and a column with no minimum is 0 wide.
 * @param {readonly TableColumnWidth[]} columns
 * @param {number} available
 * @returns {number[]}
 */
export function tableColumnWidths(columns, available) {
  const isMinimum = columns.map(() => false);
  const free = () => {
    let taken = 0;
    let shares = 0;
    columns.forEach((column, index) => {
      if (isMinimum[index]) taken += column.minWidth ?? 0;
      else shares += column.share;
    });
    return { free: Math.max(0, available - taken), shares };
  };
  const shareWidth = (/** @type {TableColumnWidth} */ column, /** @type {{ free: number, shares: number }} */ room) =>
    room.shares > 0 ? (room.free * column.share) / room.shares : 0;

  for (;;) {
    const room = free();
    let isChanged = false;
    columns.forEach((column, index) => {
      if (!isMinimum[index] && shareWidth(column, room) < (column.minWidth ?? 0)) {
        isMinimum[index] = true;
        isChanged = true;
      }
    });
    if (!isChanged) break;
  }

  const room = free();
  return columns.map((column, index) => (isMinimum[index] ? column.minWidth ?? 0 : shareWidth(column, room)));
}

/** Characters after which a wrapped value may break (`BREAK_AFTER` in wrapped_text.rs). */
export const BREAK_AFTER = Object.freeze([" ", "/", "-", ":", "."]);

/**
 * Splits `text` into pieces that each end with a break character (the last
 * piece may not), so a renderer can offer a line break after each piece
 * (`<wbr>`), the way `WrappedText` breaks after a space, `/`, `-`, `:` or `.`.
 * @param {string} text
 * @returns {string[]}
 */
export function breakPieces(text) {
  /** @type {string[]} */
  const pieces = [];
  let piece = "";
  for (const char of text) {
    piece += char;
    if (BREAK_AFTER.includes(char)) {
      pieces.push(piece);
      piece = "";
    }
  }
  if (piece) pieces.push(piece);
  return pieces;
}

/**
 * Splits `text` into pieces by the matched `ranges` (character offsets, end
 * exclusive), each piece marked as matched or not (`title_pieces` in
 * match_pieces.rs, on character offsets instead of bytes).
 * @param {string} text
 * @param {ReadonlyArray<readonly [number, number]>} ranges
 * @returns {Array<{ text: string, isMatch: boolean }>}
 */
export function matchPieces(text, ranges) {
  const chars = Array.from(text);
  const matched = chars.map(() => false);
  for (const [start, end] of ranges) {
    for (let index = Math.max(0, start); index < Math.min(end, chars.length); index += 1) matched[index] = true;
  }

  /** @type {Array<{ text: string, isMatch: boolean }>} */
  const pieces = [];
  chars.forEach((char, index) => {
    const last = pieces[pieces.length - 1];
    if (last && last.isMatch === matched[index]) last.text += char;
    else pieces.push({ text: char, isMatch: matched[index] });
  });
  return pieces;
}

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
export function subsequenceRanges(text, query) {
  const chars = Array.from(text.toLowerCase());
  const needle = Array.from(query.trim().toLowerCase());
  if (needle.length === 0) return [];

  // Prefer a contiguous match, as the ranking does.
  const at = chars.join("").indexOf(needle.join(""));
  if (at >= 0) {
    const start = Array.from(chars.join("").slice(0, at)).length;
    return [[start, start + needle.length]];
  }

  /** @type {Array<[number, number]>} */
  const ranges = [];
  let next = 0;
  for (const letter of needle) {
    let found = -1;
    for (let index = next; index < chars.length; index += 1) {
      if (chars[index] === letter) {
        found = index;
        break;
      }
    }
    if (found < 0) return null;
    const last = ranges[ranges.length - 1];
    if (last && last[1] === found) last[1] = found + 1;
    else ranges.push([found, found + 1]);
    next = found + 1;
  }
  return ranges;
}

/**
 * @typedef {object} PaletteEntry
 * @property {string} group Name of the group the entry is listed under.
 * @property {string} title Main text of the entry.
 * @property {string} [detail] Muted text after the title; the query is matched against it too.
 */

/**
 * @typedef {object} PaletteMatch
 * @property {number} index Position of the entry in the given list.
 * @property {Array<[number, number]>} ranges Character ranges of its title that match; empty when only the detail matches.
 */

/**
 * Lower-cases `text` character by character and finds the non-overlapping
 * places of `needle`, an already lower-cased text, as character ranges of
 * `text` (`FoldedText::find_all` in palette_list.rs, on characters).
 * @param {string} text
 * @param {string} needle
 * @returns {Array<[number, number]>}
 */
function foldedFindAll(text, needle) {
  /** @type {number[]} */
  const origins = [];
  let folded = "";
  Array.from(text).forEach((char, index) => {
    const lower = char.toLowerCase();
    folded += lower;
    for (let unit = 0; unit < lower.length; unit += 1) origins.push(index);
  });

  /** @type {Array<[number, number]>} */
  const ranges = [];
  let from = 0;
  for (;;) {
    const at = folded.indexOf(needle, from);
    if (at < 0) break;
    const end = at + needle.length;
    /** @type {[number, number]} */
    const range = [origins[at], origins[end - 1] + 1];
    const last = ranges[ranges.length - 1];
    if (last && range[0] < last[1]) last[1] = range[1];
    else ranges.push(range);
    from = end;
  }
  return ranges;
}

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
export function anchorPosition(cursor, area, menuWidth, menuHeight, margin) {
  const clamp = (/** @type {number} */ value, /** @type {number} */ min, /** @type {number} */ max) =>
    Math.min(Math.max(value, min), max);
  const cx = clamp(cursor.x, 0, area.width);
  const cy = clamp(cursor.y, 0, area.height);

  const x =
    cx + menuWidth + margin <= area.width
      ? Math.min(cx + margin, area.width - margin - menuWidth)
      : Math.max(cx - menuWidth - margin, margin);
  const y =
    cy + menuHeight + margin <= area.height
      ? Math.min(cy + margin, area.height - margin - menuHeight)
      : Math.max(cy - menuHeight - margin, margin);

  const maxX = Math.max(area.width - menuWidth - margin, margin);
  const maxY = Math.max(area.height - menuHeight - margin, margin);
  return { x: clamp(x, margin, maxX), y: clamp(y, margin, maxY) };
}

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
export function sharePanelHeight(available, sections) {
  const headers = sections.reduce((sum, section) => sum + Math.max(section.header, 0), 0);
  let free = Math.max(available - headers, 0);
  /** @type {Array<number | undefined>} */
  const bodies = sections.map((section) => (section.open ? undefined : 0));

  for (;;) {
    const waiting = bodies.flatMap((body, index) => (body === undefined ? [index] : []));
    if (waiting.length === 0) break;
    const share = free / waiting.length;
    const small = waiting.filter((index) => Math.max(sections[index].content, 0) <= share);
    if (small.length === 0) {
      for (const index of waiting) bodies[index] = share;
      break;
    }
    for (const index of small) {
      const content = Math.max(sections[index].content, 0);
      bodies[index] = content;
      free -= content;
    }
  }

  return sections.map((section, index) => Math.max(section.header, 0) + (bodies[index] ?? 0));
}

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
export function paletteMatches(entries, query) {
  const needle = Array.from(query.trim())
    .map((char) => char.toLowerCase())
    .join("");
  /** @type {string[]} */
  const groups = [];
  for (const entry of entries) if (!groups.includes(entry.group)) groups.push(entry.group);

  /** @type {PaletteMatch[]} */
  const matches = [];
  for (const group of groups) {
    entries.forEach((entry, index) => {
      if (entry.group !== group) return;
      if (needle === "") {
        matches.push({ index, ranges: [] });
        return;
      }
      const ranges = foldedFindAll(entry.title, needle);
      if (ranges.length > 0) matches.push({ index, ranges });
      else if (entry.detail !== undefined && foldedFindAll(entry.detail, needle).length > 0) matches.push({ index, ranges: [] });
    });
  }
  return matches;
}
