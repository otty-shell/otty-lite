import { cx } from "./cx";
import { fontStyle, type KitFont } from "./font";
import "./kit.css";

export interface EllipsisTextProps {
  /** The whole text; it stays the element's text, as widget queries see the full text. */
  text: string;
  /** Text size in pixels (`size`). */
  size: number;
  /** The font (`font`). Default "ui". */
  font?: KitFont;
  /** CSS color (`color`). Inherited without it. */
  color?: string;
  /** Horizontal alignment inside the available width (`align_x`). Default "left". */
  align?: "left" | "center" | "right";
  /**
   * `shrink(reserved)`: as wide as the shown text, so a neighbor in the same
   * row sits right after it, cut to leave `reserved` pixels free for that
   * neighbor. Without it the text fills its width.
   */
  shrink?: number;
  /** `link()`: as wide as the shown text, in the link color (accent). */
  link?: boolean;
  /** Pointer over a link: it is underlined. */
  hovered?: boolean;
  className?: string;
}

/**
 * `EllipsisText` (ellipsis_text.rs): one line of text (line height 1.3, iced's
 * `LineHeight::default()`) that ends with "…" when it is wider than its
 * space. Rust measures and drops characters from the end (`fit`); Lite lets
 * CSS `text-overflow: ellipsis` cut it, which keeps a space before the "…"
 * that `fit` trims.
 */
export function EllipsisText({
  text,
  size,
  font = "ui",
  color,
  align = "left",
  shrink,
  link = false,
  hovered = false,
  className,
}: EllipsisTextProps) {
  const isShrunk = link || shrink !== undefined;

  return (
    <span
      className={cx(
        "otl-ellipsis-text",
        isShrunk && "is-shrunk",
        link && "otl-link",
        link && hovered && "is-hovered",
        className,
      )}
      style={{
        ...fontStyle(font),
        fontSize: size,
        color: link ? undefined : color,
        textAlign: align,
        maxWidth: shrink ? `calc(100% - ${shrink}px)` : undefined,
      }}
    >
      {text}
    </span>
  );
}
