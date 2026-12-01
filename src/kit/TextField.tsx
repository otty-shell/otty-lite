import type { ReactNode } from "react";
import { Button } from "./Button";
import { cx } from "./cx";
import "./kit.css";

export interface FieldLabelProps {
  /** The label above the field; empty leaves the label row out. */
  label: string;
  /** The muted word after the label, e.g. "optional". */
  optional?: string;
  /** The muted line under the field (`Note::Hint`). */
  hint?: string;
  /** Says how to fix the value, in status-error (`Note::Error`); replaces the hint. */
  error?: string;
  children: ReactNode;
}

/**
 * The parts every form field shares (field_chrome.rs `labelled`): the label
 * row (`LABEL_SIZE` 12.5px text-body, the optional word in text-muted
 * SPACE_1 after it), the field SPACE_2 (6px) under it, and a small (12/16,
 * `small_text`) hint in text-muted or error in status-error SPACE_2 under
 * the field.
 */
export function FieldLabel({ label, optional, hint, error, children }: FieldLabelProps) {
  const note = error ?? hint;
  return (
    <div className="otl-field">
      {label ? (
        <div className="otl-field__label">
          {label}
          {optional ? <span className="otl-field__optional">{optional}</span> : null}
        </div>
      ) : null}
      {children}
      {note ? <div className={cx("otl-field__note", error !== undefined && "is-error")}>{note}</div> : null}
    </div>
  );
}

export interface InputBoxProps {
  value: string;
  placeholder?: string;
  /** The field has the focus: a focus border and the caret after the text. */
  focused?: boolean;
  /** The value is wrong: a status-error border, even while focused. */
  invalid?: boolean;
  /** No input handler: background and value fade to 45%. */
  disabled?: boolean;
  /** Hides the typed characters (`secure`), one "•" each. */
  secure?: boolean;
}

/**
 * The boxed mono input of the form fields (field_chrome.rs `mono_input` and
 * `input_style`): TERM 13/20 mono text in text-strong, padding PADDING_Y
 * PADDING_X (7 11, 34px high), surface-raised, radius-sm and a 1px border:
 * status-error when invalid, focus while focused, `line-soft` at rest
 * (`rest_border`); the placeholder in text-muted. Disabled fades the
 * background and the value (`faded`).
 */
export function InputBox({ value, placeholder, focused = false, invalid = false, disabled = false, secure = false }: InputBoxProps) {
  const shown = secure ? "•".repeat([...value].length) : value;
  return (
    <div
      className={cx("otl-input", focused && "is-focused", invalid && "is-invalid", disabled && "is-disabled")}
      role="textbox"
      aria-label={placeholder}
      aria-disabled={disabled || undefined}
    >
      {shown ? <span className="otl-input__value">{shown}</span> : focused ? null : <span className="otl-input__placeholder">{placeholder}</span>}
      {focused ? <span className="otl-input__caret" /> : null}
      {focused && !shown && placeholder ? <span className="otl-input__placeholder">{placeholder}</span> : null}
    </div>
  );
}

export interface TextFieldProps extends InputBoxProps {
  label: string;
  optional?: string;
  hint?: string;
  error?: string;
  /** A secondary Button right of the input, SPACE_2 after it, e.g. "Browse" (`action`). */
  action?: string;
  /** Pointer over the action button. */
  actionHovered?: boolean;
  /** Rows floating under the input, e.g. folders whose path starts with the typed text (`suggestions`). */
  suggestions?: string[];
  /** The lit suggestion row (`highlighted_suggestion`). */
  highlighted?: number;
}

/**
 * `TextField` (text_field.rs): a labelled single-line mono input with a hint
 * or an error under it (the error replaces the hint and colors the border),
 * an optional secondary action button after the input, and the suggestions
 * floating under it in the look of a menu (floating_list.rs `open_list`:
 * LIST_GAP 4 under the field, at least LIST_MIN_WIDTH 260 wide, at most
 * LIST_ROWS 8 rows; each row 12.5px mono, `suggestion_row`).
 */
export function TextField({ label, optional, hint, error, action, actionHovered = false, suggestions = [], highlighted, ...input }: TextFieldProps) {
  const box = <InputBox {...input} invalid={input.invalid || error !== undefined} />;
  const withList =
    suggestions.length > 0 ? (
      <div className="otl-text-field__anchor">
        {box}
        <div className="otl-menu otl-floating-list" role="listbox">
          {suggestions.map((suggestion, index) => (
            <div
              key={suggestion}
              className={cx("otl-menu__item", "otl-floating-list__row", highlighted === index && "is-lit")}
              role="option"
              aria-selected={highlighted === index}
              data-option={suggestion}
            >
              <span className="otl-text-field__suggestion">{suggestion}</span>
            </div>
          ))}
        </div>
      </div>
    ) : (
      box
    );
  return (
    <FieldLabel label={label} optional={optional} hint={hint} error={error}>
      {action ? (
        <div className="otl-text-field__line">
          {withList}
          <Button label={action} hovered={actionHovered} />
        </div>
      ) : (
        withList
      )}
    </FieldLabel>
  );
}
