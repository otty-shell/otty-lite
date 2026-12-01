// Lite Kit: the page of one thing (details_header.rs, details_page.rs), a
// settings row (setting_row.rs), fixed and keyed form values
// (read_only_field.rs, key_value_field.rs) and the states of the read-only
// data views the app added since the containers mode (key_value_list.rs
// `entry_element`, data_tree.rs `heading_link`, inspector_tabs.rs as a
// select, day_bars.rs `current` and `bar_with_part`), with the texts the app
// gives them (crates/app/i18n/src/locales/en.json).
import { Chip } from "../../src/kit/Chip.tsx";
import { DataTree } from "../../src/kit/DataTree.tsx";
import { DayBars, type DayBar } from "../../src/kit/DayBars.tsx";
import { DetailsHeader } from "../../src/kit/DetailsHeader.tsx";
import { DetailsPage } from "../../src/kit/DetailsPage.tsx";
import { Glyph } from "../../src/kit/Glyph.tsx";
import { IconButton } from "../../src/kit/IconButton.tsx";
import { InspectorTabs } from "../../src/kit/InspectorTabs.tsx";
import { KeyValueField } from "../../src/kit/KeyValueField.tsx";
import { KeyValueList } from "../../src/kit/KeyValueList.tsx";
import { ReadOnlyField } from "../../src/kit/ReadOnlyField.tsx";
import { SettingRow } from "../../src/kit/SettingRow.tsx";
import { Switch } from "../../src/kit/Switch.tsx";
import { Item, Items, Line } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Kit: details pages, settings and read-only data",
  order: 130,
  components: ["DetailsHeader", "DetailsPage", "SettingRow", "ReadOnlyField", "KeyValueField", "KeyValueList", "DataTree", "InspectorTabs", "DayBars"],
  rust: [
    "crates/ui/kit/src/components/details_header.rs",
    "crates/ui/kit/src/components/details_page.rs",
    "crates/ui/kit/src/components/setting_row.rs",
    "crates/ui/kit/src/components/read_only_field.rs",
    "crates/ui/kit/src/components/key_value_field.rs",
    "crates/ui/kit/src/components/key_value_list.rs",
    "crates/ui/kit/src/components/data_tree.rs",
    "crates/ui/kit/src/components/inspector_tabs.rs",
    "crates/ui/kit/src/components/day_bars.rs",
  ],
} satisfies SectionMeta;

/** The logo of a page header, ICON_EDGE (26) in text-strong. */
function Logo() {
  return (
    <span style={{ display: "flex", color: "var(--text-strong)" }}>
      <Glyph name="agent-codex" size={26} />
    </span>
  );
}

/** Refresh and "⋯", 6 apart, as the agents pages put them at the right end. */
function HeaderButtons({ hovered }: { hovered?: "refresh" | "more" }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <IconButton icon="refresh" label="Refresh" hovered={hovered === "refresh"} />
      <IconButton icon="dots" label="More actions" hovered={hovered === "more"} tooltipOpen={hovered === "more"} />
    </span>
  );
}

/** Small muted text, as `small_text(…, text-muted)` draws it. */
function Muted({ children }: { children: string }) {
  return <span style={{ fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-line-height)", color: "var(--text-muted)" }}>{children}</span>;
}

/** Hours of a day, the share of one project lit (`bar_with_part`). */
const hours: DayBar[] = [0, 0, 0, 0, 0, 0, 0, 1.2, 3.4, 2.1, 4.8, 2.2, 0.6, 3.9, 5.1, 2.7, 1.1, 0, 0, 0, 0, 0, 0, 0].map((value, hour) => {
  const part = Math.round(value * (hour % 3 === 0 ? 0.6 : 0.25) * 10) / 10;
  const time = `${String(hour).padStart(2, "0")}:00`;
  // As the Agents usage block's bar tooltip: the line, then rows of what the bar is made of.
  return {
    value,
    part,
    tip: { lines: [`${time}: ${value}M tokens`], groups: [[["Input", `${Math.round(value * 0.7 * 10) / 10}M`], ["Output", `${Math.round(value * 0.3 * 10) / 10}M`]]] },
  };
});

/** A week, the current day in the middle (`current`). */
const week = [2.4, 3.1, 1.8, 4.2, 0, 0, 0].map((value, index) => ({ value, tip: `Day ${index + 1}: ${value}M tokens` }));

export default function DetailsSection() {
  return (
    <Items>
      <Item title="DetailsHeader: icon, title, note and tag, the actions at the end; a warn tag with its tooltip; a long title cut with …" rust={[rust.DetailsHeader]} surface="canvas">
        <div style={{ display: "grid", gap: 24, width: 600, paddingBottom: 28 }}>
          <DetailsHeader icon={<Logo />} title="Codex (Work)" actions={<HeaderButtons />} />
          <DetailsHeader
            icon={<Logo />}
            title="OpenAI usage"
            note="1.2.0"
            tag={{ label: "Community", warn: true, tooltip: "Nobody reviewed this plugin", tooltipOpen: true }}
            actions={<HeaderButtons hovered="refresh" />}
          />
          <div style={{ width: 380 }}>
            <DetailsHeader icon={<Logo />} title="A plugin with a very long name that does not fit the line" note="0.4.1" tag={{ label: "Reviewed" }} actions={<HeaderButtons />} />
          </div>
        </div>
      </Item>

      <Item title="DetailsPage: the header over the body, at most a form wide and centred" rust={[rust.DetailsPage, rust.DetailsHeader]} surface="canvas">
        <div style={{ display: "flex", width: 600, height: 260, border: "1px dashed var(--line)" }}>
          <DetailsPage
            header={<DetailsHeader icon={<Logo />} title="Codex (Work)" actions={<HeaderButtons />} />}
            body={
              <KeyValueList
                entries={[
                  { key: "Folder", value: "~/.codex-work" },
                  { key: "Plan", value: "Pro" },
                  { key: "Plugin", value: [{ text: "OpenAI usage", link: true }] },
                ]}
              />
            }
          />
        </div>
      </Item>

      <Item title="SettingRow: a name, its description and a switch; a name only" rust={[rust.SettingRow]}>
        <div style={{ width: 520 }}>
          <SettingRow title="Command blocks" description="Group output by command." control={<Switch on />} />
          <SettingRow title="Open links with a click" control={<Switch on={false} />} />
        </div>
      </Item>

      <Item title="read_only_field and KeyValueField: a fixed value; variables with a focused input and a hovered cross; no rows" rust={[rust.ReadOnlyField, rust.KeyValueField]}>
        <div style={{ display: "grid", gap: 16, width: 480 }}>
          <ReadOnlyField label="Provider" value="OpenAI" />
          <KeyValueField
            label="Environment variables"
            optional="optional"
            namePlaceholder="Name"
            valuePlaceholder="Value"
            addLabel="Add variable"
            removeLabel="Remove variable"
            hint="Passed to the container as it starts."
            rows={[
              { name: "RUST_LOG", value: "debug" },
              { name: "", value: "", focused: "name", crossHovered: true },
            ]}
          />
          <KeyValueField label="" rows={[]} addLabel="Add variable" addHovered />
        </div>
      </Item>

      <Item title="KeyValueList with an element value (chips); DataTree with a heading that is a link, hovered" rust={[rust.KeyValueList, rust.DataTree]}>
        <Line>
          <div style={{ width: 330 }}>
            <KeyValueList
              entries={[
                { key: "Image", value: [{ text: "nginx:1.27", link: true }] },
                {
                  key: "Networks",
                  element: (
                    <span style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      <Chip label="bridge" />
                      <Chip label="otty-net" />
                    </span>
                  ),
                },
              ]}
            />
          </div>
          <div style={{ width: 330 }}>
            <DataTree
              parts={[
                {
                  title: "Networks",
                  rows: [
                    { key: "otty-net", heading: true, link: true, hovered: true },
                    { depth: 1, key: "IPAddress", value: "172.18.0.2" },
                    { depth: 1, key: "Gateway", value: "172.18.0.1" },
                  ],
                },
              ]}
            />
          </div>
        </Line>
      </Item>

      <Item title="InspectorTabs: too narrow for the row, a NoteSelect; its list open" rust={[rust.InspectorTabs, rust.NoteSelect]}>
        <Line>
          <div style={{ width: 160 }}>
            <InspectorTabs tabs={["Overview", "Logs", "Inspect"]} selected="Logs" narrow />
          </div>
          <div style={{ width: 160, height: 140 }}>
            <InspectorTabs tabs={["Overview", "Logs", "Inspect"]} selected="Logs" narrow listOpen />
          </div>
        </Line>
      </Item>

      <Item title="DayBars: hours with the share of one project lit and a tooltip of a line and rows; a week with the current day in the middle" rust={[rust.DayBars]} surface="canvas">
        <div style={{ display: "grid", gap: 40, width: 520, paddingTop: 60 }}>
          <DayBars bars={hours} axis={["00:00", "23:00"]} hovered={14} />
          <DayBars bars={week} axis={["Mon", "Sun"]} current={3} />
          <Muted>Bars after the current one have no value yet.</Muted>
        </div>
      </Item>
    </Items>
  );
}
