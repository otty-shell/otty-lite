import { Kbd } from "./Kbd";
import "./kit.css";

/** One piece of a FloatingNote (`Part` in floating_note.rs): body text, muted text or a shortcut hint. */
export type FloatingNotePart = { text: string } | { muted: string } | { kbd: string };

export interface FloatingNoteProps {
  /** The parts in order, 10 apart. */
  parts: FloatingNotePart[];
  /** Fades the whole note, from 0 (invisible) to 1 (fully shown). Default 1. */
  opacity?: number;
}

/**
 * `FloatingNote` (floating_note.rs): a pill that floats over a pane,
 * 30px high (`size::FLOATING_NOTE`), padding 0 12 (`PADDING_X`), parts 10
 * apart (`GAP`), on surface-overlay with radius-sm and shadow-popover:
 * SMALL text in text-body or text-muted, and Kbd hints. Place it yourself
 * (absolute) over the pane.
 */
export function FloatingNote({ parts, opacity = 1 }: FloatingNoteProps) {
  return (
    <span className="otl-floating-note" style={opacity === 1 ? undefined : { opacity }}>
      {parts.map((part, index) =>
        "kbd" in part ? (
          <Kbd key={index} label={part.kbd} />
        ) : "muted" in part ? (
          <span key={index} className="otl-floating-note__text is-muted">
            {part.muted}
          </span>
        ) : (
          <span key={index} className="otl-floating-note__text">
            {part.text}
          </span>
        ),
      )}
    </span>
  );
}
