import { Icon, type IconName } from "./Icon";

/*
 * Small structural shapes the kit draws itself (crates/ui/kit/src/components/glyph.rs),
 * drawn in currentColor like the icons from assets/svg. The paths are copied
 * from glyph.rs as they are; Rust draws them in black and paints them with
 * `glyph::tinted`, Lite with the CSS color (or the `color` prop).
 */

/** Body of the pin of `PIN` and `PIN_FILLED`. */
const PIN_PATH =
  "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z";

const glyphs = {
  /** Chevron pointing right: a closed tree node or section (`CARET_CLOSED`). */
  "caret-closed": {
    viewBox: "0 0 12 12",
    body: '<path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  /** Chevron pointing down: an open tree node or section (`CARET_OPEN`). */
  "caret-open": {
    viewBox: "0 0 12 12",
    body: '<path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  /** Cross that removes a token or closes a row (`CROSS`). */
  cross: {
    viewBox: "0 0 16 16",
    body: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  },
  /** Up arrow of a column sorted A to Z (`SORT_UP`, `glyph::arrow(true)`). */
  "sort-up": {
    viewBox: "0 0 12 12",
    body: '<path d="M6 10V2.5M2.75 5.5 6 2.25 9.25 5.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  /** Down arrow of a column sorted Z to A (`SORT_DOWN`, `glyph::arrow(false)`). */
  "sort-down": {
    viewBox: "0 0 12 12",
    body: '<path d="M6 2v7.5M2.75 6.5 6 9.75 9.25 6.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  /** Three dots, the "⋯" button that opens a menu of more actions (`DOTS`, `glyph::dots`). */
  dots: {
    viewBox: "0 0 24 24",
    body: '<g fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></g>',
  },
  /** Check: a command that ended with exit code 0 (`CHECK`, `glyph::check`). */
  check: {
    viewBox: "0 0 24 24",
    body: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  /** Ring with a gap, the shape the spinner turns (`RING`, `glyph::ring`, kit-internal). */
  ring: {
    viewBox: "0 0 24 24",
    body: '<path d="M12 3a9 9 0 1 0 9 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  },
  /** Pin outline: a mode that is not pinned (`PIN`, `glyph::pin(false)`, kit-internal). */
  pin: {
    viewBox: "0 0 24 24",
    body: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="${PIN_PATH}"/></g>`,
  },
  /** Filled pin: a pinned mode (`PIN_FILLED`, `glyph::pin(true)`, kit-internal). */
  "pin-filled": {
    viewBox: "0 0 24 24",
    body: `<g fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="${PIN_PATH}"/></g>`,
  },
} as const;

export type GlyphName = keyof typeof glyphs;

/** An icon from assets/svg or a kit glyph. */
export type KitIcon = IconName | GlyphName;

function isGlyph(name: KitIcon): name is GlyphName {
  return Object.prototype.hasOwnProperty.call(glyphs, name);
}

export interface GlyphProps {
  name: KitIcon;
  /** Edge in CSS pixels. */
  size: number;
  /** Paints the shape in this CSS color, as `glyph::tinted(icon, edge, color)`; currentColor without it. */
  color?: string;
  className?: string;
}

/** Draws a kit glyph or an assets/svg icon by name, in currentColor or `color` (`glyph::tinted`). */
export function Glyph({ name, size, color, className }: GlyphProps) {
  if (!isGlyph(name)) {
    return <Icon name={name} size={size} color={color} className={className} />;
  }

  const glyph = glyphs[name];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={glyph.viewBox}
      width={size}
      height={size}
      className={className}
      style={color ? { color } : undefined}
      focusable="false"
      aria-hidden
      data-glyph={name}
      dangerouslySetInnerHTML={{ __html: glyph.body }}
    />
  );
}
