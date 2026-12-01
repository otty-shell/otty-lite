import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { FieldLabel, InputBox } from "./TextField";
import "./kit.css";

/** One row of a KeyValueField: a name and its value, e.g. ["RUST_LOG", "debug"]. */
export interface KeyValueFieldRow {
  name: string;
  value: string;
  /** Which input has the focus. */
  focused?: "name" | "value";
  /** Pointer over the cross of the row: its tooltip shows. */
  crossHovered?: boolean;
}

export interface KeyValueFieldProps {
  /** The label above the field, e.g. "Environment variables". */
  label: string;
  rows: KeyValueFieldRow[];
  /** The muted word beside the label, in the app's language, e.g. "optional". */
  optional?: string;
  /** The line under the field. */
  hint?: string;
  /** Shown while the name input is empty, e.g. "NAME". */
  namePlaceholder?: string;
  /** Shown while the value input is empty, e.g. "value". */
  valuePlaceholder?: string;
  /** The text of the add button, e.g. "Add variable". */
  addLabel?: string;
  /** The tooltip of the cross on each row, e.g. "Remove variable". */
  removeLabel?: string;
  addHovered?: boolean;
  /** No handlers set: the crosses and the add button are disabled (Lite inputs have no disabled look). */
  disabled?: boolean;
}

/**
 * `KeyValueField` (key_value_field.rs): rows of a name input
 * (`NAME_PORTION` 2) and a value input (`VALUE_PORTION` 3), boxed mono
 * inputs as in TextField, and a CONTROL_MD (28) cross, SPACE_2 (6) apart on
 * one centre; the rows SPACE_2 apart, then the plain ghost small add
 * button (`field_chrome::add_button`), under the label (with the optional
 * word) and over the hint. The kit shows no text of its own: every label
 * and placeholder comes from the app.
 */
export function KeyValueField({
  label,
  rows,
  optional,
  hint,
  namePlaceholder = "",
  valuePlaceholder = "",
  addLabel = "",
  removeLabel = "",
  addHovered = false,
  disabled = false,
}: KeyValueFieldProps) {
  return (
    <FieldLabel label={label} optional={optional} hint={hint}>
      <div className="otl-key-value-field">
        {rows.map((row, index) => (
          <div key={index} className="otl-key-value-field__row" data-key-value-row={index}>
            <div className="otl-key-value-field__name">
              <InputBox value={row.name} placeholder={namePlaceholder} focused={row.focused === "name"} />
            </div>
            <div className="otl-key-value-field__value">
              <InputBox value={row.value} placeholder={valuePlaceholder} focused={row.focused === "value"} />
            </div>
            <span className="otl-key-value-field__cross">
              <IconButton icon="cross" label={removeLabel} hovered={row.crossHovered} tooltipOpen={row.crossHovered} disabled={disabled} />
            </span>
          </div>
        ))}
        <span className="otl-key-value-field__add">
          <Button label={addLabel} kind="ghost" size="small" hovered={addHovered} disabled={disabled} />
        </span>
      </div>
    </FieldLabel>
  );
}
