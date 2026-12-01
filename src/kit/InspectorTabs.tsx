import { Divider } from "./Divider";
import { NoteSelect } from "./NoteSelect";
import { cx } from "./cx";
import "./kit.css";

export interface InspectorTabsProps {
  /** Tab labels in order, e.g. ["Overview", "Logs", "Inspect"]. */
  tabs: string[];
  /** The open tab: text-strong with a 2px accent line under its label. */
  selected: string;
  /** Pointer over this tab: its label turns text-strong. */
  hovered?: string;
  /**
   * The row does not fit the width it is given: a NoteSelect with the same
   * choices replaces it. The app measures the labels (`tabs_width`); Lite
   * takes it as a prop.
   */
  narrow?: boolean;
  /** While `narrow`: the select's list is open (`is_list_open`). */
  listOpen?: boolean;
}

/**
 * `inspector_tabs` (inspector_tabs.rs): text tabs SPACE_5 (16) apart over a
 * 1px `line` rule; each `INSPECTOR_TAB` (30) high, padding 0 2
 * (`TAB_PADDING_X`), the LABEL 12.5px label in text-muted, the open one and
 * the one under the pointer text-strong, the open one with a 2px
 * (`SELECTED_LINE`) accent line as wide as its label. When the row does not
 * fit, a NoteSelect with the same choices replaces it.
 */
export function InspectorTabs({ tabs, selected, hovered, narrow = false, listOpen = false }: InspectorTabsProps) {
  if (narrow) {
    const picked = tabs.indexOf(selected);
    return <NoteSelect options={tabs.map((label) => ({ label }))} picked={picked < 0 ? undefined : picked} open={listOpen} />;
  }

  return (
    <div className="otl-inspector-tabs" role="tablist">
      <div className="otl-inspector-tabs__row">
        {tabs.map((tab) => (
          <span
            key={tab}
            className={cx("otl-inspector-tab", tab === selected && "is-selected", tab === hovered && "is-hovered")}
            role="tab"
            aria-selected={tab === selected}
            data-inspector-tab={tab}
          >
            <span className="otl-inspector-tab__label">{tab}</span>
            <span className="otl-inspector-tab__line" />
          </span>
        ))}
      </div>
      <Divider />
    </div>
  );
}
