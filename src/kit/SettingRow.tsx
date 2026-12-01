import type { ReactNode } from "react";
import { Divider } from "./Divider";
import "./kit.css";

export interface SettingRowProps {
  /** The name of the setting, e.g. "Command blocks". */
  title: string;
  /** The line under the name that says what the setting does. */
  description?: string;
  /** The control in the 280px column at the right, aligned to its right edge, e.g. a Switch. */
  control?: ReactNode;
}

/**
 * `SettingRow` (setting_row.rs): the name (BODY 13px, text-strong) and the
 * small muted description `TEXT_GAP` (2) under it on the left, the control
 * in a `CONTROL_WIDTH` (280) column on the right, aligned to its end,
 * SPACE_6 (24) apart and on one centre; padding `PADDING_Y` (14) 0 and a
 * 1px rule under the row.
 */
export function SettingRow({ title, description, control }: SettingRowProps) {
  return (
    <div className="otl-setting-row">
      <div className="otl-setting-row__line">
        <div className="otl-setting-row__texts">
          <span className="otl-setting-row__title">{title}</span>
          {description ? <span className="otl-setting-row__description">{description}</span> : null}
        </div>
        {control !== undefined ? <div className="otl-setting-row__control">{control}</div> : null}
      </div>
      <Divider />
    </div>
  );
}
