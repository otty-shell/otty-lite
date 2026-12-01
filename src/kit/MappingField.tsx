import type { ReactNode } from "react";
import { Button } from "./Button";
import { FieldLabel, InputBox } from "./TextField";
import { IconButton } from "./IconButton";
import "./kit.css";

/** One row of a MappingField (`MappingRow`): something on this computer mapped to something in the container. */
export interface MappingRow {
  source: string;
  target: string;
  sourcePlaceholder?: string;
  targetPlaceholder?: string;
  /** Which input has the focus. */
  focused?: "source" | "target";
  /** Colors the border of the source and/or the target input `status-error` (`invalid`). */
  sourceInvalid?: boolean;
  targetInvalid?: boolean;
  /** A small status-error line under the row (`error`). */
  error?: string;
  /** More under the row, before the error, such as a switch (`detail`). */
  detail?: ReactNode;
  /** The control after the inputs, e.g. a Segmented or a Switch. */
  control?: ReactNode;
}

export interface MappingFieldProps {
  sourceHeading: string;
  targetHeading: string;
  /** Between the inputs; "→" by default, ":" for ports. */
  separator?: string;
  /** Width of the control column in px (`CONTROL_WIDTH`, 108 by default), so every row lines up. */
  controlWidth?: number;
  rows: MappingRow[];
  /** The tooltip of each row's cross, e.g. "Remove this port". */
  removeLabel: string;
  /** The add button under the rows, e.g. "Add port". */
  addLabel: string;
  addHovered?: boolean;
  /** No `on_add`: the add button is disabled. */
  addDisabled?: boolean;
  hint?: string;
}

/**
 * `MappingField` (mapping_field.rs): the muted headings (only above rows),
 * then rows of source, separator (ARROW_WIDTH 16, text-faint), target, the
 * control column and the CONTROL_MD cross, SPACE_2 apart, each with its
 * detail and error SPACE_1 under it; the plain small add button
 * (field_chrome.rs `add_button`) under them and the hint.
 */
export function MappingField({
  sourceHeading,
  targetHeading,
  separator = "→",
  controlWidth = 108,
  rows,
  removeLabel,
  addLabel,
  addHovered = false,
  addDisabled = false,
  hint,
}: MappingFieldProps) {
  const control = { width: controlWidth, flex: "none" } as const;
  return (
    <FieldLabel label="" hint={hint}>
      <div className="otl-mapping">
        {rows.length > 0 ? (
          <div className="otl-mapping__row is-heading">
            <span className="otl-mapping__heading">{sourceHeading}</span>
            <span className="otl-mapping__separator" />
            <span className="otl-mapping__heading">{targetHeading}</span>
            <span style={control} />
            <span className="otl-mapping__cross" />
          </div>
        ) : null}
        {rows.map((row, index) => {
          const line = (
            <div key={index} className="otl-mapping__row" data-mapping-row={index}>
              <div className="otl-mapping__input" data-mapping-part="source">
                <InputBox value={row.source} placeholder={row.sourcePlaceholder} focused={row.focused === "source"} invalid={row.sourceInvalid} />
              </div>
              <span className="otl-mapping__separator">{separator}</span>
              <div className="otl-mapping__input" data-mapping-part="target">
                <InputBox value={row.target} placeholder={row.targetPlaceholder} focused={row.focused === "target"} invalid={row.targetInvalid} />
              </div>
              <div style={control}>{row.control}</div>
              <span className="otl-mapping__cross">
                <IconButton icon="cross" label={removeLabel} />
              </span>
            </div>
          );
          if (row.detail === undefined && row.error === undefined) return line;
          return (
            <div key={index} className="otl-mapping__lines">
              {line}
              {row.detail}
              {row.error !== undefined ? <span className="otl-mapping__error">{row.error}</span> : null}
            </div>
          );
        })}
        <span className="otl-mapping__add" data-mapping-add>
          <Button label={addLabel} kind="ghost" size="small" hovered={addHovered} disabled={addDisabled} />
        </span>
      </div>
    </FieldLabel>
  );
}
