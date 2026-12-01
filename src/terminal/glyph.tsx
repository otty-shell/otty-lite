// The kit's own small shapes (crates/ui/kit/src/components/glyph.rs), drawn
// in currentColor. They are not files in otty/assets/svg, so they are not in
// the generated icon set; the paths are copied from glyph.rs as they are.

interface GlyphProps {
  size: number;
  className?: string;
}

interface Shape {
  viewBox: string;
  fill?: string;
  strokeWidth: number;
  /** `stroke-linejoin="round"`; CROSS has no joins and leave it out in glyph.rs. */
  roundJoin?: boolean;
  path: string;
}

/** `CHECK`: a command that ended with exit code 0. */
const CHECK: Shape = { viewBox: "0 0 24 24", strokeWidth: 2.6, roundJoin: true, path: "M5 12.5l4.5 4.5L19 7.5" };
/** `CROSS`: a command that failed. */
const CROSS: Shape = { viewBox: "0 0 16 16", strokeWidth: 1.5, path: "M4.5 4.5l7 7M11.5 4.5l-7 7" };
/** `CARET_CLOSED` and `CARET_OPEN`: the fold arrow of a folded and of an open block. */
const CARET_CLOSED: Shape = { viewBox: "0 0 12 12", strokeWidth: 1.5, roundJoin: true, path: "M4.5 2.5 8 6l-3.5 3.5" };
const CARET_OPEN: Shape = { viewBox: "0 0 12 12", strokeWidth: 1.5, roundJoin: true, path: "M2.5 4.5 6 8l3.5-3.5" };
/** `SORT_UP` (`glyph::arrow(true)`): the button that goes to the start of a command block. */
const ARROW_UP: Shape = { viewBox: "0 0 12 12", strokeWidth: 1.5, roundJoin: true, path: "M6 10V2.5M2.75 5.5 6 2.25 9.25 5.5" };

function Glyph({ shape, size, className }: GlyphProps & { shape: Shape }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={shape.viewBox}
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={shape.strokeWidth}
      strokeLinecap="round"
      strokeLinejoin={shape.roundJoin ? "round" : undefined}
      focusable="false"
      aria-hidden
    >
      <path d={shape.path} />
    </svg>
  );
}

export function CheckGlyph(props: GlyphProps) {
  return <Glyph shape={CHECK} {...props} />;
}

export function CrossGlyph(props: GlyphProps) {
  return <Glyph shape={CROSS} {...props} />;
}

/** `glyph::caret(is_open)`: down while open, right while closed. */
export function CaretGlyph({ isOpen, ...props }: GlyphProps & { isOpen: boolean }) {
  return <Glyph shape={isOpen ? CARET_OPEN : CARET_CLOSED} {...props} />;
}

export function ArrowUpGlyph(props: GlyphProps) {
  return <Glyph shape={ARROW_UP} {...props} />;
}

