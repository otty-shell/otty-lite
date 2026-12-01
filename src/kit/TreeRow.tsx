import { Glyph, type KitIcon } from "./Glyph";
import { LetterIcon } from "./LetterIcon";
import type { SessionTone } from "./SessionRow";
import { Tag } from "./Tag";
import { TargetDot, type TargetKind } from "./TargetDot";
import { Tooltip, type TooltipText } from "./Tooltip";
import { cx } from "./cx";
import "./kit.css";

export interface TreeRowProps {
  label: string;
  /** Nesting level; each one adds `tree-indent` (8px). */
  depth?: number;
  /** A row that can open: true draws the open caret, false the closed one. */
  caret?: boolean;
  /** Icon before the label, 14px, text-muted (text-strong on a selected row) unless `iconColor`. */
  icon?: KitIcon;
  /** CSS color for the icon, e.g. "var(--accent)"; a selected row keeps it. */
  iconColor?: string;
  /** First letter of this name on a rounded square, in place of an icon (`letter_icon`), in the icon's colors. */
  letter?: string;
  /** Target dot before the label. */
  dot?: TargetKind;
  /** Short muted tag right after the label, e.g. "OTTY". */
  tag?: string;
  /** State word in the note, e.g. "running". */
  state?: string;
  /** Count in the note, after the state word. */
  count?: number;
  /** Color of the note (`count_tone`). */
  countTone?: SessionTone;
  /**
   * Keeps the note whole at the right edge and lets the label give way
   * (`keep_note`), for a row whose number matters more than its name.
   */
  keepNote?: boolean;
  /** The whole label (`whole_label`), shown in a tooltip under the row while `wholeLabelOpen`. */
  wholeLabel?: TooltipText;
  /** The pointer is over a row whose label is cut: the tooltip with `wholeLabel` shows. */
  wholeLabelOpen?: boolean;
  /** Surface-selected background, text-strong label. */
  selected?: boolean;
  /** Surface-raised background. */
  hovered?: boolean;
  /** A dragged row would drop here: accent background, on-accent label. */
  dropTarget?: boolean;
}

/**
 * `TreeRow` (tree_row.rs): ROW (30) high, radius-sm, padding 0 8
 * (PADDING_X), indented depth x TREE_INDENT (8). Before the label, columns
 * MARK_WIDTH (14) wide, GAP (7) apart: the caret (CARET_SIZE 12, centred,
 * text-muted), the icon or letter, the dot (at the column's right edge).
 * The body label (text-body; text-strong selected; on-accent on a drop
 * target) keeps its room and ends with "…" only when it does not fit; a
 * Tag (in a ROW-high line) follows GAP after it. The caption note (state
 * word and count, in `countTone`) is right-aligned at least NOTE_GAP (8)
 * after the label or tag and gives way first, down to its "…"; with
 * `keepNote` it stays whole and the label gives way.
 */
export function TreeRow({
  label,
  depth = 0,
  caret,
  icon,
  iconColor,
  letter,
  dot,
  tag,
  state,
  count,
  countTone = "muted",
  keepNote = false,
  wholeLabel,
  wholeLabelOpen = false,
  selected = false,
  hovered = false,
  dropTarget = false,
}: TreeRowProps) {
  const note = [state, count === undefined ? undefined : String(count)].filter((part) => part !== undefined).join(" ");
  // An icon without a color of its own, and a letter, follow the label: brighter on the selected row.
  const markColor = selected ? "var(--text-strong)" : "var(--text-muted)";

  const row = (
    <div
      className={cx(
        "otl-tree-row",
        selected && "is-selected",
        hovered && "is-hovered",
        dropTarget && "is-drop-target",
        keepNote && "keeps-note",
      )}
      role="treeitem"
      aria-selected={selected}
      aria-expanded={caret}
    >
      {depth > 0 ? <span className="otl-tree-row__indent" style={{ width: `calc(${depth} * var(--tree-indent))` }} /> : null}
      <span className="otl-tree-row__content">
        {caret !== undefined ? (
          <span className="otl-tree-row__mark otl-tree-row__mark--caret">
            <Glyph name={caret ? "caret-open" : "caret-closed"} size={12} />
          </span>
        ) : null}
        {icon ? (
          <span className="otl-tree-row__mark" style={{ color: iconColor ?? markColor }}>
            <Glyph name={icon} size={14} />
          </span>
        ) : null}
        {letter !== undefined ? (
          <span className="otl-tree-row__mark">
            <LetterIcon name={letter} edge={14} color={markColor} />
          </span>
        ) : null}
        {dot ? (
          <span className="otl-tree-row__mark otl-tree-row__mark--dot">
            <TargetDot kind={dot} />
          </span>
        ) : null}
        <span className="otl-tree-row__body">
          <span className="otl-tree-row__named">
            <span className="otl-tree-row__label">{label}</span>
            {tag !== undefined ? (
              <span className="otl-tree-row__tag">
                <Tag label={tag} lineHeight={30} />
              </span>
            ) : null}
          </span>
          {note ? <span className={`otl-tree-row__note otl-session-tone--${countTone}`}>{note}</span> : null}
        </span>
      </span>
    </div>
  );

  if (wholeLabel === undefined || !wholeLabelOpen) return row;

  return (
    <div className="otl-tree-row-tip">
      <Tooltip label={wholeLabel} open>
        {row}
      </Tooltip>
    </div>
  );
}
