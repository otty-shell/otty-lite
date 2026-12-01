// Sizes of the terminal widget, read from the Rust sources of otty. Every
// number names the file it comes from; colors are not here, they are the
// CSS variables of src/generated/tokens.css.

/**
 * Terminal font size: `typography::TERM.size()` (crates/ui/kit/src/typography.rs),
 * the default of `TerminalFonts` (crates/app/theme/src/fonts.rs), which
 * `terminal_settings::base` (crates/app/otty/src/terminal_settings.rs) hands
 * to the widget. The same value is `--type-term-size` in tokens.css.
 */
export const FONT_SIZE = 13;

/**
 * Line height of the terminal font relative to its size:
 * `FontSettings::default().scale_factor` (crates/ui/terminal/src/settings.rs).
 * The app does not change it.
 */
export const FONT_SCALE_FACTOR = 1.3;

/**
 * Advance of a JetBrains Mono glyph in em: 600 of 1000 units. `font_measure`
 * (crates/ui/terminal/src/font.rs) measures an "m" at the font size.
 */
export const GLYPH_ADVANCE_EM = 0.6;

/**
 * Width of a cell: the measured "m" (7.8 px) cut to whole pixels, as
 * `TerminalEngine::resize` stores it (`size.width as u16`,
 * crates/ui/terminal/src/engine.rs). The text is fitted to it with letter
 * spacing (`grid_fit_letter_spacing`, crates/ui/terminal/src/text/draw.rs).
 */
export const CELL_WIDTH = Math.floor(FONT_SIZE * GLYPH_ADVANCE_EM);

/** Height of a row: 13 px x 1.3 = 16.9 px, cut to 16 px like the width. */
export const CELL_HEIGHT = Math.floor(FONT_SIZE * FONT_SCALE_FACTOR);

/** The line box the glyphs are centered in: `LineHeight::Relative(1.3)` (text/draw.rs). */
export const TEXT_LINE_HEIGHT = FONT_SIZE * FONT_SCALE_FACTOR;

/** Letter spacing that puts every glyph on the 7 px grid. */
export const LETTER_SPACING = CELL_WIDTH - FONT_SIZE * GLYPH_ADVANCE_EM;

/** Space between the left or right edge of the pane and the text: `TEXT_INSET_X` (crates/ui/terminal/src/view.rs). */
export const TEXT_INSET_X = 16;

/** Space above the first row and below the last row of a block: `BLOCK_GAP` (crates/ui/terminal/src/row_layout.rs). */
export const BLOCK_GAP = 6;

/** Height of the line under a block: `BLOCK_LINE_HEIGHT` (row_layout.rs). */
export const BLOCK_LINE_HEIGHT = 1;

/** The gap and the line under the last row of a block: `BLOCK_GAP_BELOW` (row_layout.rs). */
export const BLOCK_GAP_BELOW = BLOCK_GAP + BLOCK_LINE_HEIGHT;

/** Width of the stripe at the left edge of a failed block: `FAILED_STRIPE_WIDTH` (crates/ui/terminal/src/block_paint.rs). */
export const FAILED_STRIPE_WIDTH = 2;

/** `SCROLL_MARK_WIDTH`, `ACTIVE_SCROLL_MARK_WIDTH`, `SCROLL_MARK_MIN_HEIGHT` (crates/ui/terminal/src/scroll_mark.rs). */
export const SCROLL_MARK_WIDTH = 4;
export const ACTIVE_SCROLL_MARK_WIDTH = 8;
export const SCROLL_MARK_MIN_HEIGHT = 48;

// crates/ui/kit/src/components/block_status_line.rs
/** `STATUS_GAP` = `SPACE_2`: between the icon, the word and the duration. */
export const STATUS_GAP = 6;
/** `BADGE_GAP` = `SPACE_4`: between the status and the "N lines hidden" tag. */
export const BADGE_GAP = 12;
/** `ARROW_X`: the fold arrow stands 1 px in from the left edge. */
export const ARROW_X = 1;

// crates/ui/kit/src/components/icon_button.rs
/** `TINY_EDGE` and `TINY_ICON_SIZE`: the fold arrow button and its caret. */
export const TINY_BUTTON = 14;
export const TINY_ICON = 10;
/** `IconButtonSize::Small` = `CONTROL_SM` with the 16 px icon: the go-to-start button. */
export const SMALL_BUTTON = 24;
export const BUTTON_ICON = 16;

// crates/ui/kit/src/components/block_outcome.rs
/** `ICON_SIZE`: the check, the cross and the spinner of a status. */
export const OUTCOME_ICON = 12;

// crates/ui/kit/src/components/tag.rs
/** `PADDING_X`, `SPACE_Y`, `MAX_HEIGHT` of the "N lines hidden" tag. */
export const TAG_PADDING_X = 6;
export const TAG_SPACE_Y = 2;
export const TAG_MAX_HEIGHT = 16;

// crates/ui/kit/src/components/block_header.rs
/** `HEADER_HEIGHT`, `HEADER_GAP`, `HEADER_PADDING_RIGHT` (`SPACE_3`). */
export const HEADER_HEIGHT = 30;
export const HEADER_GAP = 10;
export const HEADER_PADDING_RIGHT = 8;

/** Height of the tag in a line `lineHeight` high (`tag_height`, tag.rs). */
export function tagHeight(lineHeight: number): number {
  return Math.min(Math.max(lineHeight - 2 * TAG_SPACE_Y, 0), TAG_MAX_HEIGHT);
}
