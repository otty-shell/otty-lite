import { FieldLabel } from "./TextField";
import "./kit.css";

export interface ReadOnlyFieldProps {
  /** The label, in the look of a TextField label, e.g. "Provider". */
  label: string;
  /** The value the user can not change, e.g. "OpenAI". */
  value: string;
}

/**
 * `read_only_field` (read_only_field.rs): `value` as small text-body text
 * (SMALL 12/16) under the label of `field_chrome::labelled`, so a fixed
 * value lines up with the fields around it.
 */
export function ReadOnlyField({ label, value }: ReadOnlyFieldProps) {
  return (
    <FieldLabel label={label}>
      <span className="otl-read-only-field__value">{value}</span>
    </FieldLabel>
  );
}
