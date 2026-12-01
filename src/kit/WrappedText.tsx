import { Fragment } from "react";
import { breakPieces } from "./layout.mjs";
import { cx } from "./cx";
import "./kit.css";

/** One piece of a wrapped value: plain text or a link (`ValuePart` in key_value_list.rs). */
export interface ValuePart {
  text: string;
  /** A link: accent text that sends its own message when pressed. */
  link?: boolean;
  /** Pointer over the link: it is underlined. */
  hovered?: boolean;
}

/** A value: plain text, or its parts in order. */
export type Value = string | ValuePart[];

export interface WrappedTextProps {
  value: Value;
  /** The width follows the widest line, up to the room, instead of filling it (`fit_text`). */
  fitText?: boolean;
  className?: string;
}

function Breakable({ text }: { text: string }) {
  const pieces = breakPieces(text);
  return (
    <>
      {pieces.map((piece, index) => (
        <Fragment key={index}>
          {piece}
          {index < pieces.length - 1 ? <wbr /> : null}
        </Fragment>
      ))}
    </>
  );
}

/**
 * `WrappedText` (wrapped_text.rs): text that fills its width and breaks
 * after a space, `/`, `-`, `:` or `.` first (`BREAK_AFTER`) and between
 * characters only when a piece is wider than the line; newlines stay. Links
 * in the accent color, underlined under the pointer (`UNDERLINE_RISE` 2,
 * `UNDERLINE_WIDTH` 1). The parts wrap as one text, so a link can break
 * onto the next line too.
 */
export function WrappedText({ value, fitText = false, className }: WrappedTextProps) {
  const parts: ValuePart[] = typeof value === "string" ? [{ text: value }] : value;

  return (
    <span className={cx("otl-wrapped-text", fitText && "is-fit-text", className)}>
      {parts.map((part, index) =>
        part.link ? (
          <span key={index} className={cx("otl-link", part.hovered && "is-hovered")}>
            <Breakable text={part.text} />
          </span>
        ) : (
          <Breakable key={index} text={part.text} />
        ),
      )}
    </span>
  );
}
