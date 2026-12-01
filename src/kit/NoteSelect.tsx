import { Glyph, type KitIcon } from "./Glyph";
import { FieldLabel } from "./TextField";
import { cx } from "./cx";
import "./kit.css";

/** One option of a NoteSelect (`NoteSelectOption`): its label, an optional logo before it and an optional muted note after it. */
export interface NoteSelectOption {
  label: string;
  /** A one-color logo before the label, ICON_SIZE (14) square, tinted as the label (`with_icon`). */
  icon?: KitIcon;
  /** The muted note after the label (`with_note`). */
  note?: string;
}

export interface NoteSelectProps {
  options: NoteSelectOption[];
  /** Index of the picked option; none shows an empty field. */
  picked?: number;
  /** The list floats under the field (`open`). */
  open?: boolean;
  /** Pointer over the field. */
  hovered?: boolean;
  /** Option of the open list under the pointer. */
  hoveredOption?: number;
  /** Shown above the field, as a TextField's label (`label`). */
  label?: string;
  /** The muted line under the field, as a TextField's hint (`hint`). */
  hint?: string;
}

/**
 * `NoteSelect` (note_select.rs): a drop-down whose options show a muted note
 * after their label, such as "Postgres   Docker". The field (`field_view`)
 * shows the picked option's logo, its label (BODY 13/20 text-strong) and
 * note (12.5px text-muted, filling the row), SPACE_3 apart, and the
 * CARET_SIZE (12) caret in text-muted; padding 7 11 (34px), surface-raised
 * with the 1px line-soft edge of a field at rest, surface-hover under the
 * pointer and while the list is open (`field_style`). The open list floats
 * under it (floating_list.rs `open_list`) with the Menu look, the picked
 * option lit: each row its logo (text-body), its 12.5px label filling the
 * row and its muted note. Label and hint as a TextField's.
 */
export function NoteSelect({ options, picked, open = false, hovered = false, hoveredOption, label = "", hint }: NoteSelectProps) {
  const chosen = picked === undefined ? undefined : options[picked];
  return (
    <FieldLabel label={label} hint={hint}>
      <div className="otl-note-select">
        <div className={cx("otl-note-select__field", (hovered || open) && "is-lit")} role="combobox" aria-expanded={open} aria-label={label || undefined}>
          {chosen?.icon ? <Glyph name={chosen.icon} size={14} className="otl-note-select__icon" /> : null}
          <span className="otl-note-select__label">{chosen?.label ?? ""}</span>
          <span className="otl-note-select__note">{chosen?.note ?? ""}</span>
          <Glyph name="caret-open" size={12} className="otl-note-select__caret" />
        </div>
        {open ? (
          <div className="otl-menu otl-floating-list" role="listbox">
            {options.map((option, index) => (
              <div
                key={option.label}
                className={cx("otl-menu__item", "otl-floating-list__row", (hoveredOption === index || picked === index) && "is-lit")}
                role="option"
                aria-selected={picked === index}
                data-option={option.label}
              >
                {option.icon ? <Glyph name={option.icon} size={14} className="otl-note-select__option-icon" /> : null}
                <span className="otl-note-select__option-label">{option.label}</span>
                {option.note ? <span className="otl-note-select__option-note">{option.note}</span> : null}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </FieldLabel>
  );
}
