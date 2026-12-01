import { FieldLabel } from "./TextField";
import { IconButton } from "./IconButton";
import "./kit.css";

export interface TokenFieldProps {
  label: string;
  optional?: string;
  /** The words so far, each a token with its cross (`TokenList::tokens`). */
  tokens?: string[];
  /** The text typed after the tokens (`TokenList::input`). */
  input?: string;
  placeholder?: string;
  /** The input has the focus: the caret after the typed text. */
  focused?: boolean;
  /** The tooltip of each token's cross (`remove_label`). */
  removeLabel?: string;
  hint?: string;
}

/**
 * `TokenField` (token_field.rs): program arguments as tokens and an input
 * after them, wrapping, in a surface-raised box (BOX_PADDING 5 6,
 * radius-sm, no border) that is 34px high for one line. A token: 24px,
 * 12px mono text-strong on surface-chip, radius-xs, padding-left 8, then
 * its Small cross. The input: 12.5px mono on 16px lines, at least 140px
 * wide, the placeholder text-muted. Label, optional word and hint as a
 * TextField's.
 */
export function TokenField({ label, optional, tokens = [], input = "", placeholder, focused = false, removeLabel = "Remove", hint }: TokenFieldProps) {
  return (
    <FieldLabel label={label} optional={optional} hint={hint}>
      <div className="otl-token-field">
        {tokens.map((token, index) => (
          <span key={index} className="otl-token-field__token">
            {token}
            <IconButton icon="cross" label={removeLabel} size="small" />
          </span>
        ))}
        <span className="otl-token-field__input" role="textbox" aria-label={placeholder}>
          {input}
          {focused ? <span className="otl-token-field__caret" /> : null}
          {input === "" && placeholder ? <span className="otl-token-field__placeholder">{placeholder}</span> : null}
        </span>
      </div>
    </FieldLabel>
  );
}
