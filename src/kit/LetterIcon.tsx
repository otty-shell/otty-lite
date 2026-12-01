import "./kit.css";

/** `LETTER_SHARE`: the part of the edge the letter fills. */
const LETTER_SHARE = 0.62;

export interface LetterIconProps {
  /** The name whose first letter or digit, in upper case, is drawn; "?" for a name with none. */
  name: string;
  /** Edge of the square in pixels, the edge of the svg icon it stands for. Default 16. */
  edge?: number;
  /** CSS color of the letter. Default text-strong. */
  color?: string;
}

/** `first_letter`: the first letter or digit of `name` in upper case; "?" for a name with none. */
function firstLetter(name: string): string {
  for (const character of name) {
    if (/[\p{Alphabetic}\p{N}]/u.test(character)) return character.toUpperCase();
  }
  return "?";
}

/**
 * `letter_icon` (letter_icon.rs): the first letter of a name, UI_SEMIBOLD
 * at LETTER_SHARE (0.62) of the edge, in the middle of a square `edge`
 * pixels wide with a 1px (`size::LINE`) `line` border and radius-xs. The
 * icon of something that has no icon of its own, such as a provider no
 * plugin serves.
 */
export function LetterIcon({ name, edge = 16, color = "var(--text-strong)" }: LetterIconProps) {
  return (
    <span className="otl-letter-icon" style={{ width: edge, height: edge, fontSize: edge * LETTER_SHARE, color }} aria-hidden>
      {firstLetter(name)}
    </span>
  );
}
