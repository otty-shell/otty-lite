// Lite Kit: the parts of a list screen and of its inspector: badges, tags,
// the filter field and its toolbar, the table, the inspector's header and
// tabs, the key-value list, the data tree and the log view, in the states
// they draw. The sample data is made up for the gallery.
import type { ReactNode } from "react";
import { Button } from "../../src/kit/Button.tsx";
import { cell, DataTable, type TableColumn, type TableRow } from "../../src/kit/DataTable.tsx";
import { DataTree, type DataTreePart } from "../../src/kit/DataTree.tsx";
import { IconButton } from "../../src/kit/IconButton.tsx";
import { InspectorHeader } from "../../src/kit/InspectorHeader.tsx";
import { InspectorTabs } from "../../src/kit/InspectorTabs.tsx";
import { KeyValueEntryView, KeyValueList, type KeyValueEntry } from "../../src/kit/KeyValueList.tsx";
import { LogView } from "../../src/kit/LogView.tsx";
import { StatusBadge } from "../../src/kit/StatusBadge.tsx";
import { Switch } from "../../src/kit/Switch.tsx";
import { Tag, WarnTag } from "../../src/kit/Tag.tsx";
import { TagRow } from "../../src/kit/TagRow.tsx";
import { TagSearchField } from "../../src/kit/TagSearchField.tsx";
import { OverflowMenu, Toolbar, type ToolbarItem } from "../../src/kit/Toolbar.tsx";
import { WrappedText } from "../../src/kit/WrappedText.tsx";
import { subsequenceRanges, tableHeightForRows } from "../../src/kit/layout.mjs";
import { Item, Items, Line } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Kit: lists, tables and inspectors",
  order: 135,
  components: [
    "StatusBadge",
    "Switch",
    "Button",
    "Tag",
    "WarnTag",
    "TagSearchField",
    "TagRow",
    "Toolbar",
    "OverflowMenu",
    "DataTable",
    "InspectorHeader",
    "InspectorTabs",
    "KeyValueList",
    "KeyValueEntryView",
    "WrappedText",
    "DataTree",
    "LogView",
  ],
  rust: [
    rust.StatusBadge.path,
    rust.Switch.path,
    rust.Button.path,
    rust.Tag.path,
    rust.TagSearchField.path,
    rust.TagSearch.path,
    rust.SuggestionInput.path,
    rust.FloatingList.path,
    rust.MatchPieces.path,
    rust.TagRow.path,
    rust.Toolbar.path,
    rust.OverflowMenu.path,
    rust.DataTable.path,
    rust.InspectorHeader.path,
    rust.InspectorTabs.path,
    rust.KeyValueList.path,
    rust.WrappedText.path,
    rust.DataTree.path,
    rust.LogView.path,
  ],
} satisfies SectionMeta;

/** A frame of a fixed size, so a component that fills its parent has one. */
function Frame({ width, height, children }: { width: number; height?: number; children: ReactNode }) {
  return <div style={{ display: "flex", flexDirection: "column", width, height, maxWidth: "100%", minHeight: 0 }}>{children}</div>;
}

const toolbarItems: ToolbarItem[] = [
  { icon: "plus", label: "Add service" },
  { icon: "broom", label: "Remove stopped" },
  { icon: "refresh", label: "Refresh" },
];

/** A key suggestion with the typed text matched. */
const key = (text: string, typed: string, highlighted = false) => ({
  kind: "key" as const,
  text,
  ranges: subsequenceRanges(text, typed) ?? [],
  highlighted,
});
const name = (text: string, typed: string) => ({ kind: "name" as const, text, ranges: subsequenceRanges(text, typed) ?? [] });

const serviceColumns: TableColumn[] = [
  { title: "Name", share: 3, minWidth: 94, sortable: true },
  { title: "Status", share: 2, minWidth: 104, sortable: true },
  { title: "Image", share: 3, minWidth: 96, sortable: true },
  { title: "Group", share: 2, minWidth: 80, sortable: true },
  { title: "Ports", share: 2, minWidth: 130, sortable: true },
  { title: "Age", share: 1, minWidth: 52, sortable: true },
];

const serviceRows: TableRow[] = [
  {
    cells: [
      cell.mono("api"),
      cell.badge("Running", "ok"),
      cell.mutedMono("example/api:1.4"),
      cell.link("demo"),
      cell.parts([{ text: "8000:8000/tcp", link: true }]),
      cell.muted("2 d"),
    ],
  },
  {
    cells: [
      cell.mono("web"),
      cell.badge("Running", "ok"),
      cell.mutedMono("example/web:1.4"),
      { kind: "link", text: "demo", hovered: true },
      cell.parts([
        { text: "8080:80/tcp", link: true },
        { text: ", " },
        { text: "8443:443/tcp", link: true },
      ]),
      cell.muted("2 d"),
    ],
  },
  {
    cells: [
      cell.mono("worker-with-a-rather-long-name"),
      { ...cell.badge("Exited (1)", "error"), tooltip: "the queue was not reachable" },
      cell.mutedMono("example/worker:1.4"),
      cell.link("demo"),
      cell.mutedMono("—"),
      cell.muted("2 d"),
    ],
  },
  {
    menu: false,
    cells: [
      cell.mono("cache"),
      cell.badge("Paused", "warn"),
      cell.mutedMono("example/cache:7"),
      cell.muted(""),
      cell.mutedMono("6379/tcp"),
      cell.muted("5 d"),
    ],
  },
];

const fileColumns: TableColumn[] = [
  { title: "File", share: 4, minWidth: 140, sortable: true },
  { title: "Kind", share: 2, minWidth: 72, sortable: true },
  { title: "Size", share: 1, minWidth: 76, align: "end", sortable: true },
  { title: "Lines", share: 1, minWidth: 76, align: "end", sortable: true },
];

const fileRows: TableRow[] = [
  ["src/index.ts", "source", "4.2 KB", "128"],
  ["src/cli.ts", "source", "2.9 KB", "96"],
  ["README.md", "text", "1.1 KB", "40"],
].map(([file, kind, size, count]) => ({
  cells: [cell.mono(file), cell.mutedMono(kind), cell.number(size), cell.number(count)],
}));

const overview: KeyValueEntry[] = [
  { key: "Image", value: [{ text: "example/api:1.4", link: true }] },
  { key: "ID", value: "5e0c2a91f7b3" },
  { key: "Ports", value: [{ text: "8000:8000/tcp", link: true }] },
  { key: "Volumes", value: [{ text: "demo-data", link: true }, { text: " → /var/lib/demo" }] },
  {
    key: "Networks",
    value: [
      { text: "bridge", link: true },
      { text: ", " },
      { text: "demo", link: true },
    ],
  },
  { key: "Command", value: "/usr/local/bin/api --config /etc/demo/api.toml --listen 0.0.0.0:8000" },
];

const inspect: DataTreePart[] = [
  {
    title: "General",
    rows: [
      { key: "Id", value: "5e0c2a91f7b3d4e8a6c1f09b72e5d3a4c8b6f1e0d9a7c5b3e2f1a0d9c8b7a6e5" },
      { key: "Name", value: "/api" },
      { key: "Image", value: [{ text: "sha256:9f8e7d6c5b4a39281706f5e4d3c2b1a0f9e8d7c6b5a49382716f5e4d3c2b1a0", link: true }] },
      { key: "RestartCount", value: "0" },
    ],
  },
  {
    title: "State",
    open: true,
    rows: [
      { key: "Status", value: "running" },
      { key: "Pid", value: "4121" },
      { key: "Health", heading: true },
      { depth: 1, key: "Status", value: "healthy" },
      { depth: 1, key: "FailingStreak", value: "0" },
    ],
  },
  { title: "Config", open: false, rows: [] },
  { title: "Mounts", open: false, rows: [] },
];

const logLines = [
  "2026-11-30T08:00:01Z info listening on 0.0.0.0:8000",
  "2026-11-30T08:00:02Z info connected to the queue at queue:5672",
  '2026-11-30T08:14:52Z info GET /health 200 0.8ms user-agent="curl/8.9.1"',
  "2026-11-30T08:15:07Z info POST /jobs 201 12.4ms",
  "2026-11-30T08:15:08Z warn job 4812 took longer than 10s, it is still running and will be checked again in a minute",
  "2026-11-30T08:16:10Z info job 4812 done in 62.1s",
  "2026-11-30T09:40:21Z info cleaning up uploads older than 7 days",
  "2026-11-30T09:40:21Z info cleaned up 0 uploads",
  "2026-11-30T09:58:44Z info GET /jobs 200 2.4ms",
];

export default function DataSection() {
  return (
    <Items>
      <Item title="StatusBadge: tones, wrapping, tooltip" rust={[rust.StatusBadge]}>
        <Line>
          <StatusBadge label="Running" tone="ok" />
          <StatusBadge label="Paused" tone="warn" />
          <StatusBadge label="Exited (1)" tone="error" />
          <StatusBadge label="Exited (0)" tone="neutral" />
        </Line>
        <Frame width={150}>
          <StatusBadge label="Exited (137) 3 days ago" tone="error" wrapping />
        </Frame>
        <div style={{ padding: "0 0 28px 120px" }}>
          <StatusBadge label="Exited (1)" tone="error" tooltip="the queue was not reachable" tooltipOpen />
        </div>
      </Item>

      <Item title="Switch: on, off, no label, label cut with …" rust={[rust.Switch]}>
        <Line>
          <Switch on label="Follow" />
          <Switch on={false} label="Raw JSON" />
          <Switch on={false} />
        </Line>
        <Frame width={120}>
          <Switch on label="Show command blocks" />
        </Frame>
      </Item>

      <Item title="Button: primary with its shortcut, secondary, ghost small idle and hovered, danger, disabled" rust={[rust.Button]}>
        <Line>
          <Button label="Run" kind="primary" shortcut="Ctrl Enter" />
          <Button label="Cancel" />
          <Button label="Clear all" kind="ghost" size="small" />
          <Button label="Clear all" kind="ghost" size="small" hovered />
          <Button label="Remove" kind="danger" />
          <Button label="Pull" disabled />
        </Line>
      </Item>

      <Item title="Tag: in a 22px and a 16px line; WarnTag in a 20px line" rust={[rust.Tag, rust.WarnTag]}>
        <Line>
          <Tag label="20 lines hidden" />
          <Tag label="1 line hidden" lineHeight={16} />
          <WarnTag label="Community" lineHeight={20} />
        </Line>
      </Item>

      <Item
        title="TagSearchField: empty, focused with text, disabled, key suggestions, a key and a name matched, values"
        rust={[rust.TagSearchField, rust.TagSearch, rust.SuggestionInput, rust.FloatingList, rust.MatchPieces]}
      >
        <Frame width={320}>
          <TagSearchField placeholder="Filter by name or key:value" />
        </Frame>
        <Frame width={320}>
          <TagSearchField value="web" focused />
        </Frame>
        <Frame width={320}>
          <TagSearchField value="web" disabled />
        </Frame>
        <Frame width={320} height={240}>
          <TagSearchField value="" focused suggestions={["Name", "Status", "Image", "Group", "Ports", "Age"].map((text) => key(text, ""))} />
        </Frame>
        <Frame width={320} height={150}>
          <TagSearchField value="st" focused suggestions={[key("Status", "st", true), name("worker-with-a-rather-long-name", "st")]} />
        </Frame>
        <Frame width={200} height={150}>
          <TagSearchField
            value="image:ap"
            focused
            suggestions={[{ kind: "value", text: "example/api:1.4", ranges: subsequenceRanges("example/api:1.4", "ap") ?? [] }]}
          />
        </Frame>
      </Item>

      <Item title="TagRow: tags with a cross and Clear all; a cross hovered; no handler; a long tag wrapping in a 260px row" rust={[rust.TagRow]}>
        <TagRow tags={["Status:running", "Group:demo"]} />
        <TagRow tags={["Status:running", "Group:demo"]} hoveredCross={1} clearAllHovered />
        <TagRow tags={["Image:api"]} interactive={false} />
        <TagRow tags={["Status:running", "Image:registry.example.com/team/backend/api-gateway:2026.11.30-build.4812"]} width={260} />
      </Item>

      <Item title="Toolbar: room for all; the field shrunk; the buttons in the ⋯ menu, open; OverflowMenu idle, hovered, with its tooltip" rust={[rust.Toolbar, rust.OverflowMenu]}>
        <Toolbar field={<TagSearchField placeholder="Filter by name or key:value" />} items={toolbarItems} width={560} />
        <Toolbar field={<TagSearchField placeholder="Filter by name or key:value" />} items={toolbarItems} width={260} />
        <div style={{ display: "flex", justifyContent: "flex-end", width: 460, maxWidth: "100%", height: 150 }}>
          <Toolbar field={<TagSearchField placeholder="Filter by name or key:value" />} items={toolbarItems} width={210} menuOpen moreHovered />
        </div>
        <Line>
          <OverflowMenu label="More actions" items={[]} />
          <OverflowMenu label="More actions" items={[]} hovered />
          <OverflowMenu label="More actions" items={[]} hovered tooltipOpen />
        </Line>
        <div style={{ height: 16 }} />
      </Item>

      <Item
        title="DataTable: sorted column, selected row, hovered row, hovered title, links, ⋯ hovered, a row without menu, cut text; numbers at the end; icon links; the empty row"
        rust={[rust.DataTable, rust.EllipsisText]}
        surface="canvas"
      >
        <Frame width={640} height={tableHeightForRows(4)}>
          <DataTable
            columns={serviceColumns}
            rows={serviceRows}
            sort={{ column: 1, direction: "ascending" }}
            selected={0}
            hovered={1}
            hoveredHeader={0}
            menuHovered={1}
            rowMenuLabel="More actions"
          />
        </Frame>
        <Frame width={560} height={tableHeightForRows(3)}>
          <DataTable columns={fileColumns} rows={fileRows} sort={{ column: 2, direction: "descending" }} rowMenuLabel="More actions" />
        </Frame>
        <Frame width={560} height={tableHeightForRows(3)}>
          <DataTable
            columns={[
              { title: "Title", share: 5, minWidth: 220, sortable: true },
              { title: "Profile", share: 2, minWidth: 120, sortable: true },
              { title: "Updated", share: 1, minWidth: 96, sortable: true },
            ]}
            rows={[
              { cells: [cell.plain("Fix the parser"), cell.iconLink("agent-codex", "Codex (Main)"), cell.muted("2 min ago")] },
              { cells: [cell.plain("Port the tables"), { kind: "icon-link", icon: "agent-claude-code", text: "Claude Code (Work)", hovered: true }, cell.muted("1 h ago")] },
              { cells: [cell.plain("Write the docs"), cell.iconLink("agent-codex", "Codex (Main)"), cell.muted("3 d ago")] },
            ]}
            sort={{ column: 2, direction: "descending" }}
            selected={0}
            hovered={1}
            rowMenuLabel="Session actions"
          />
        </Frame>
        <Frame width={560} height={tableHeightForRows(1)}>
          <DataTable columns={serviceColumns} rows={[]} emptyMessage="Nothing matches “web”" rowMenuLabel="More actions" />
        </Frame>
      </Item>

      <Item title="InspectorHeader: a title, its badge and buttons (one hovered); a hint under it; InspectorTabs: Overview open, Inspect hovered" rust={[rust.InspectorHeader, rust.InspectorTabs]}>
        <Frame width={320}>
          <InspectorHeader
            title="api"
            status={<StatusBadge label="Up 2 days" tone="ok" wrapping />}
            actions={
              <>
                <IconButton icon="shell" label="Shell" />
                <IconButton icon="restart" label="Restart" />
                <IconButton icon="stop" label="Stop" hovered />
                <IconButton icon="pause" label="Pause" />
                <IconButton icon="trash" label="Remove" tone="danger" />
              </>
            }
          />
        </Frame>
        <Frame width={320}>
          <InspectorHeader
            title="worker-with-a-rather-long-name"
            status={<StatusBadge label="Removing" tone="neutral" wrapping />}
            hint="The engine is removing this service."
          />
        </Frame>
        <Frame width={320}>
          <InspectorTabs tabs={["Overview", "Logs", "Inspect"]} selected="Overview" hovered="Inspect" />
        </Frame>
      </Item>

      <Item title="KeyValueList: two columns, links, wrapping values; stacked under 264px; KeyValueEntryView with a hovered link; WrappedText" rust={[rust.KeyValueList, rust.WrappedText]}>
        <Frame width={330}>
          <KeyValueList entries={overview} />
        </Frame>
        <Frame width={240}>
          <KeyValueList entries={overview.slice(0, 4)} />
        </Frame>
        <Frame width={330}>
          <KeyValueEntryView entry={{ key: "Ports", value: [{ text: "8000:8000/tcp", link: true, hovered: true }] }} stacked />
        </Frame>
        <Frame width={160}>
          <WrappedText value="0.0.0.0:18080->8080/tcp, [::]:18080->8080/tcp" />
        </Frame>
      </Item>

      <Item title="DataTree: a group, an open section with a deeper row, closed sections" rust={[rust.DataTree]}>
        <Frame width={330}>
          <DataTree parts={inspect} />
        </Frame>
      </Item>

      <Item title="LogView: following, the last lines in view; from the start, cut at the bottom" rust={[rust.LogView]}>
        <Line>
          <Frame width={330}>
            <LogView lines={logLines} height={180} atEnd />
          </Frame>
          <Frame width={330} height={120}>
            <LogView lines={logLines} />
          </Frame>
        </Line>
      </Item>
    </Items>
  );
}
