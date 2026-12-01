// Lite Kit: every component of the window in each state it draws.
import { VERSION } from "../samples";
import { Chip } from "../../src/kit/Chip.tsx";
import { Divider } from "../../src/kit/Divider.tsx";
import { IconButton } from "../../src/kit/IconButton.tsx";
import { Kbd } from "../../src/kit/Kbd.tsx";
import { Menu } from "../../src/kit/Menu.tsx";
import { ContextMenu } from "../../src/kit/ContextMenu.tsx";
import { ModeMenu } from "../../src/kit/ModeMenu.tsx";
import { ModeSwitcher, type ModeTab } from "../../src/kit/ModeSwitcher.tsx";
import { NotificationList } from "../../src/kit/NotificationList.tsx";
import { PanelStack } from "../../src/kit/PanelStack.tsx";
import { ScreenArea } from "../../src/kit/ScreenArea.tsx";
import { TitleBar } from "../../src/kit/OttyWindow.tsx";
import { PaneHeader } from "../../src/kit/PaneHeader.tsx";
import { PanelSection } from "../../src/kit/PanelSection.tsx";
import { SessionGroup } from "../../src/kit/SessionGroup.tsx";
import { SessionRow } from "../../src/kit/SessionRow.tsx";
import { Split } from "../../src/kit/Split.tsx";
import { SplitButton } from "../../src/kit/SplitButton.tsx";
import { StatusBar } from "../../src/kit/StatusBar.tsx";
import { TargetDot } from "../../src/kit/TargetDot.tsx";
import { TitleSearch } from "../../src/kit/TitleSearch.tsx";
import { SearchField } from "../../src/kit/SearchField.tsx";
import { CommandPalette, type PaletteItem } from "../../src/kit/CommandPalette.tsx";
import { Tooltip } from "../../src/kit/Tooltip.tsx";
import { TreeRow } from "../../src/kit/TreeRow.tsx";
import { Item, Items, Line } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Kit: components",
  order: 100,
  components: [
    "Kbd",
    "TargetDot",
    "Chip",
    "IconButton",
    "Tooltip",
    "SplitButton",
    "TitleSearch",
    "SearchField",
    "CommandPalette",
    "ModeSwitcher",
    "ModeMenu",
    "PanelSection",
    "PanelStack",
    "SessionGroup",
    "SessionRow",
    "TreeRow",
    "PaneHeader",
    "Split",
    "StatusBar",
    "Menu",
    "ContextMenu",
    "Divider",
    "TitleBar",
    "NotificationList",
    "ScreenArea",
  ],
  rust: [
    rust.Kbd.path,
    rust.TargetDot.path,
    rust.Chip.path,
    rust.IconButton.path,
    rust.Tooltip.path,
    rust.SplitButton.path,
    rust.TitleSearch.path,
    rust.SearchField.path,
    rust.CommandPalette.path,
    rust.PaletteList.path,
    rust.ModeSwitcher.path,
    rust.ModeDock.path,
    rust.ModeMenu.path,
    rust.PanelSection.path,
    rust.PanelStack.path,
    rust.SessionGroup.path,
    rust.SessionRow.path,
    rust.TreeRow.path,
    rust.PaneHeader.path,
    rust.Split.path,
    rust.PaneGrid.path,
    rust.StatusBar.path,
    rust.Menu.path,
    rust.ContextMenu.path,
    rust.Divider.path,
    rust.TitleBar.path,
    rust.NotificationList.path,
    rust.ScreenArea.path,
  ],
} satisfies SectionMeta;

/** The entries of the command palette in the Rust gallery (examples/gallery.rs). */
const paletteItems: PaletteItem[] = [
  { group: "Launches", title: "laptop", target: "ssh", detail: "ubuntu@192.168.1.20", shortcut: "Alt 1" },
  { group: "Sessions", title: "zsh  ~/projects/otty", target: "local" },
  { group: "Sessions", title: "htop on laptop", target: "ssh" },
  { group: "Actions", title: "Settings: Language" },
  { group: "Actions", title: "New launch…", shortcut: "Ctrl Shift T" },
];
const paletteHints = [
  { keys: "↑↓", label: "move" },
  { keys: "Enter", label: "open" },
];

const modeTabs = [
  { icon: "mode-terminal", label: "Terminal", shortcut: "Ctrl Shift 1", active: true },
  { icon: "mode-agents", label: "Agents", shortcut: "Ctrl Shift 2" },
  { icon: "mode-containers", label: "Containers", shortcut: "Ctrl Shift 3" },
] as const;

/** Four pinned tabs and a temporary one, the one at `active` active: more than a 120px row holds. */
function narrowTabs(active: number): ModeTab[] {
  const tabs: ModeTab[] = [
    { icon: "mode-terminal", label: "Terminal", shortcut: "Ctrl Shift 1" },
    { icon: "mode-containers", label: "Containers", shortcut: "Ctrl Shift 2" },
    { icon: "mode-agents", label: "Agents", shortcut: "Ctrl Shift 3" },
    { icon: "mode-plugins", label: "Plugins", shortcut: "Ctrl Shift 4" },
    { icon: "mode-kubernetes", label: "Kubernetes", temporary: true },
  ];
  return tabs.map((tab, index) => (index === active ? { ...tab, active: true } : tab));
}

export default function KitSection() {
  return (
    <Items>
      <Item title="Kbd; TargetDot: local, ssh, staging, prod" rust={[rust.Kbd, rust.TargetDot]}>
        <Line>
          <Kbd label="Ctrl Shift K" />
          <TargetDot kind="local" />
          <TargetDot kind="ssh" />
          <TargetDot kind="staging" />
          <TargetDot kind="prod" />
        </Line>
      </Item>

      <Item title="Chip: target and note, mono, clear cross, clear hovered, cut in a narrow room, wrap within 160" rust={[rust.Chip]}>
        <Line>
          <Chip label="fedora" target="local" note="this computer" />
          <Chip label="prod-1" target="prod" />
          <Chip label="~/projects/otty" mono />
          <Chip label="compose: otty-site" clearLabel="Show all containers" />
          <Chip label="compose: otty-site" clearLabel="Show all containers" clearHovered />
        </Line>
        <Line>
          <div style={{ display: "flex", width: 70 }}>
            <Chip label="fedora work station" target="local" note="this computer" />
          </div>
          <Chip label="registry.example.com/team/image-name:1.2.3" mono clearLabel="Remove" wrapWithin={160} />
        </Line>
      </Item>

      <Item title="IconButton: tones, hover, disabled, sizes, badge, tooltip" rust={[rust.IconButton]}>
        <div style={{ paddingBottom: 28 }}>
          <Line>
            <IconButton icon="settings" label="Settings" />
            <IconButton icon="settings" label="Settings" hovered />
            <IconButton icon="panel-left" label="Left panel" tone="accent" />
            <IconButton icon="panel-left" label="Left panel" tone="accent" hovered />
            <IconButton icon="trash" label="Remove" tone="danger" />
            <IconButton icon="trash" label="Remove" tone="danger" hovered />
            <IconButton icon="panel-right" label="Right panel" disabled />
            <IconButton icon="plus" label="Small" size="small" />
            <IconButton icon="plus" label="Tiny" size="tiny" />
            <IconButton icon="bell" label="Notifications" badge={3} />
            <IconButton icon="bell" label="Notifications" badge={120} />
            <IconButton icon="focus-mode" label="Focus mode (Ctrl Shift F)" hovered tooltipOpen />
          </Line>
        </div>
      </Item>

      <Item title="Tooltip: one line below, a long line wrapping at 360, lines and rows above (tooltip_above)" rust={[rust.Tooltip]}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 160, height: 160, padding: "100px 0 0 48px" }}>
          <Tooltip label="Runs on this computer" open>
            <Chip label="fedora" target="local" />
          </Tooltip>
          <Tooltip
            label={{
              lines: ["Nov 13: 120K tokens, ~$3.10 at API prices"],
              groups: [
                [
                  ["in", "20K"],
                  ["cache write", "8K"],
                ],
                [["cached", "~$0.40"]],
              ],
            }}
            open
            placement="top"
          >
            <Chip label="Nov 13" />
          </Tooltip>
        </div>
        <div style={{ height: 96, paddingLeft: 160 }}>
          <Tooltip
            label="The container stopped because its main process ended with exit code 137 after the engine sent it a kill signal"
            open
          >
            <Chip label="Exited (137)" />
          </Tooltip>
        </div>
      </Item>

      <Item
        title="SplitButton: idle, hovered, chevron hovered with its tooltip, menu open, disabled, menu disabled"
        rust={[rust.SplitButton]}
      >
        <div style={{ height: 52 }}>
          <Line>
            <SplitButton icon="add-tab" label="New session (Ctrl Shift T)" menuLabel="More ways to start a session" />
            <SplitButton icon="add-tab" label="New session (Ctrl Shift T)" menuLabel="More ways to start a session" hovered />
            <SplitButton
              icon="add-tab"
              label="New session (Ctrl Shift T)"
              menuLabel="More ways to start a session"
              chevronHovered
              menuTooltipOpen
            />
            <span style={{ width: 96 }} />
            <SplitButton icon="add-tab" label="New session (Ctrl Shift T)" menuLabel="More ways to start a session" menuOpen />
            <SplitButton icon="add-tab" label="New session (Ctrl Shift T)" menuLabel="More ways to start a session" disabled />
            <SplitButton icon="add-tab" label="New session (Ctrl Shift T)" menuLabel="More ways to start a session" menuDisabled />
          </Line>
        </div>
      </Item>

      <Item title="TitleSearch: idle, hovered" rust={[rust.TitleSearch]} surface="chrome">
        <Line>
          <TitleSearch title="zsh" shortcut="Ctrl Shift K" />
        </Line>
        <Line>
          <TitleSearch title="nvim  ~/projects/otty" shortcut="Ctrl Shift K" hovered />
        </Line>
      </Item>

      <Item title="SearchField: typed and focused with the cross hovered, empty, no input handler" rust={[rust.SearchField]}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 260, maxWidth: "100%" }}>
          <SearchField value="lake" placeholder="Name or folder" focused clearLabel="Clear the search (Esc)" clearHovered clearTooltipOpen />
          <SearchField placeholder="Name or folder" clearLabel="Clear the search (Esc)" />
          <SearchField value="lake" placeholder="Name or folder" disabled />
        </div>
      </Item>

      <Item title="CommandPalette: all entries with one lit, a query that matches, no matches" rust={[rust.CommandPalette, rust.PaletteList]} surface="canvas">
        <CommandPalette items={paletteItems} placeholder="Search sessions, launches and actions" noMatches="No matches" hints={paletteHints} highlighted={1} />
        <CommandPalette items={paletteItems} query="la" placeholder="Search sessions, launches and actions" noMatches="No matches" hints={paletteHints} hovered={0} />
        <CommandPalette items={paletteItems} query="xyz" placeholder="Search sessions, launches and actions" noMatches="No matches" hints={paletteHints} />
      </Item>

      <Item title="ModeSwitcher: active, temporary, hovered, menu open" rust={[rust.ModeSwitcher]}>
        <Line>
          <ModeSwitcher tabs={[...modeTabs]} more={{ label: "All modes" }} />
          <ModeSwitcher
            tabs={[
              { icon: "mode-terminal", label: "Terminal" },
              { icon: "mode-agents", label: "Agents", hovered: true },
              { icon: "mode-containers", label: "Containers", active: true, temporary: true },
            ]}
            more={{ label: "All modes", open: true }}
          />
        </Line>
      </Item>

      <Item
        title="ModeSwitcher in a narrow row (ModeDock): scrolled to the active tab, scrolled to the start, scrolled between with its tooltip"
        rust={[rust.ModeSwitcher, rust.ModeDock]}
      >
        <div style={{ width: 120, height: 64, marginLeft: 24, display: "flex", flexDirection: "column", gap: 8 }}>
          <ModeSwitcher tabs={[...narrowTabs(4)]} more={{ label: "All modes" }} />
          <ModeSwitcher tabs={[...narrowTabs(4)]} more={{ label: "All modes" }} scroll={0} />
        </div>
        <div style={{ width: 120, height: 64, marginLeft: 24 }}>
          <ModeSwitcher tabs={narrowTabs(4).map((tab, index) => (index === 2 ? { ...tab, hovered: true, tooltipOpen: true } : tab))} more={{ label: "All modes" }} scroll={40} />
        </div>
      </Item>

      <Item title="ModeMenu: pinned with its note and shortcuts, a lit row, pins pinned, unpinned, hovered with its tooltip, disabled; an empty section's hint" rust={[rust.ModeMenu]} surface="canvas">
        <div style={{ paddingBottom: 28 }}>
          <Line>
            <ModeMenu
              sections={[
                {
                  label: "Pinned",
                  note: "2 of 4",
                  rows: [
                    { icon: "mode-terminal", name: "Terminal", shortcut: "Ctrl Shift 1" },
                    { icon: "mode-containers", name: "Containers", shortcut: "Ctrl Shift 2", pin: { kind: "pinned", label: "Unpin" }, hovered: true },
                    { icon: "mode-agents", name: "Agents", shortcut: "Ctrl Shift 3", pin: { kind: "pinned", label: "Unpin" } },
                  ],
                },
                {
                  label: "Other modes",
                  rows: [{ icon: "mode-plugins", name: "Plugins", pin: { kind: "unpinned", label: "Pin" }, pinHovered: true, pinTooltipOpen: true }],
                },
              ]}
            />
            <ModeMenu
              sections={[
                {
                  label: "Pinned",
                  note: "4 of 4",
                  rows: [
                    { icon: "mode-terminal", name: "Terminal", shortcut: "Ctrl Shift 1" },
                    { icon: "mode-containers", name: "Containers", shortcut: "Ctrl Shift 2", pin: { kind: "disabled", hint: "Unpin another mode first" } },
                  ],
                },
                { label: "Other modes", rows: [], hint: "No other modes yet. Kubernetes will appear here." },
              ]}
            />
          </Line>
        </div>
      </Item>

      <Item title="PanelSection: open with actions, closed with count; Divider between" rust={[rust.PanelSection, rust.Divider]}>
        <PanelSection
          title="Sessions"
          open
          actions={<SplitButton icon="add-tab" label="New session" menuLabel="New session menu" />}
        >
          <SessionGroup name="fedora" target="local" note="this computer" />
          <SessionRow title="zsh" folder="~" selected closable />
        </PanelSection>
        <Divider />
        <PanelSection title="Launches" note={4} actions={<SplitButton icon="add-tab" label="New launch" menuLabel="Launches menu" />} />
      </Item>

      <Item
        title="PanelStack in a 300px panel: Sessions keeps its content height while Launches fits; with more rows each gets its share"
        rust={[rust.PanelStack, rust.PanelSection]}
      >
        <Line>
          {[2, 9].map((rows) => (
            <div key={rows} style={{ width: 240, height: 300, display: "flex", flexDirection: "column" }}>
              <PanelStack
                sections={[
                  {
                    open: true,
                    contentHeight: 28 + 2 * 30,
                    view: (
                      <PanelSection title="Sessions" open>
                        <SessionGroup name="fedora" target="local" note="this computer" />
                        <SessionRow title="zsh" folder="~" selected />
                        <SessionRow title="nvim" folder="~/projects/otty" />
                      </PanelSection>
                    ),
                  },
                  {
                    open: true,
                    contentHeight: rows * 30,
                    view: (
                      <PanelSection title="Launches" open grow>
                        {Array.from({ length: rows }, (_, index) => (
                          <TreeRow key={index} label={`launch ${index + 1}`} dot="ssh" />
                        ))}
                      </PanelSection>
                    ),
                  },
                ]}
              />
            </div>
          ))}
        </Line>
      </Item>

      <Item
        title="SessionGroup, SessionRow: selected, hovered, close cross with its tooltip, state words with and without a folder"
        rust={[rust.SessionGroup, rust.SessionRow]}
      >
        <div style={{ width: 360, maxWidth: "100%" }}>
          <SessionGroup name="fedora" target="local" note="this computer" />
          <SessionRow title="zsh" folder="~" selected closable />
          <SessionRow title="nvim" folder="~/projects/otty" state={{ word: "editor", tone: "muted" }} closable />
          <SessionRow title="cargo" folder="~/projects/otty" hovered closable />
          <SessionRow title="htop" folder="~" hovered closable closeHovered closeTooltipOpen />
          <div style={{ height: 28 }} />
          <SessionGroup name="prod-db" target="ssh" note="ssh" />
          <SessionRow title="bash" folder="/var/log" state={{ word: "waiting", tone: "waiting" }} />
          <SessionRow title="deploy" state={{ word: "done", tone: "done" }} />
          <SessionRow title="migrate" state={{ word: "failed", tone: "failed" }} />
        </div>
      </Item>

      <Item
        title="TreeRow: carets, dots, icons, notes, selected, hovered, drop target, letter icon, tag; in 200px: a kept note, its whole label, a note giving way"
        rust={[rust.TreeRow]}
      >
        <TreeRow label="Servers" caret />
        <TreeRow label="prod-db" depth={1} dot="ssh" state="running" />
        <TreeRow label="staging" depth={1} dot="ssh" selected />
        <TreeRow label="Build" caret={false} hovered />
        <TreeRow label="cargo test" dot="local" />
        <TreeRow label="Cargo.toml" depth={1} icon="file" />
        <TreeRow label="logs" caret={false} count={3} countTone="failed" />
        <TreeRow label="Scripts" caret={false} dropTarget />
        <TreeRow label="api.example.com" letter="api.example.com" state="needs login" />
        <TreeRow label="dev@example.com" icon="agent-claude-code" tag="OTTY" state="42 % used" selected />
        <div style={{ width: 200, marginLeft: 24 }}>
          <TreeRow label="a.very.long.name@example.com" icon="agent-codex" tag="OTTY" state="42 % used" keepNote />
          <TreeRow
            label="a.very.long.name@example.com"
            icon="agent-codex"
            state="42 % used"
            keepNote
            hovered
            wholeLabel="a.very.long.name@example.com (Codex)"
            wholeLabelOpen
          />
          <div style={{ height: 28 }} />
          <TreeRow label="a-folder-with-a-long-name" caret={false} state="running" count={12} />
        </div>
      </Item>

      <Item title="PaneHeader: focused, unfocused (in a Split)" rust={[rust.PaneHeader]} surface="canvas">
        <div className="otl-gallery-split">
          <Split axis="horizontal">
            <PaneHeader program="zsh" folder="~" focused trailing={<Chip label="fedora" target="local" />} />
            <PaneHeader program="htop" folder="~/projects" trailing={<Chip label="fedora" target="local" />} />
          </Split>
        </div>
      </Item>

      <Item
        title="StatusBar: target, mono, with keys, text, button idle and hovered; 340px wide, the left items that do not fit left out"
        rust={[rust.StatusBar]}
        surface="canvas"
      >
        <StatusBar
          left={[
            { kind: "target", target: "local", name: "fedora", plain: true },
            { kind: "mono", label: "~/…/ottyrun/otty" },
            { kind: "with-keys", label: "Block 1 of 2", keys: ["Ctrl Shift ↑", "Ctrl Shift ↓"] },
          ]}
          right={[{ kind: "text", label: "3 panes" }]}
        />
        <StatusBar
          left={[{ kind: "target", target: "ssh", name: "homelab" }]}
          right={[
            { kind: "button", label: "1 session" },
            { kind: "button", label: "2 running", hovered: true },
            { kind: "text", label: `OTTY ${VERSION}` },
          ]}
        />
        <div style={{ width: 340 }}>
          <StatusBar
            left={[
              { kind: "target", target: "local", name: "fedora", plain: true },
              { kind: "mono", label: "~/…/ottyrun/otty" },
              { kind: "with-keys", label: "Block 1 of 2", keys: ["Ctrl Shift ↑", "Ctrl Shift ↓"] },
            ]}
            right={[
              { kind: "text", label: "3 panes" },
              { kind: "text", label: `OTTY ${VERSION}` },
            ]}
          />
        </div>
      </Item>

      <Item title="Menu: heading, active, hovered, shortcut, disabled, separator, danger" rust={[rust.Menu]} surface="canvas">
        <Line>
          <Menu
            entries={[
              { kind: "heading", label: "Launch" },
              { label: "Kill", active: true },
              { label: "Edit", shortcut: "Ctrl E" },
              { label: "Rename" },
              { label: "Duplicate", disabled: true },
              { kind: "separator" },
              { label: "Remove", danger: true },
            ]}
          />
          <Menu
            entries={[
              { label: "Split right", shortcut: "Ctrl Shift R" },
              { label: "Split down", shortcut: "Ctrl Shift D", hovered: true },
              { kind: "separator" },
              { label: "Close pane", danger: true, hovered: true },
            ]}
          />
        </Line>
      </Item>

      <Item
        title="ContextMenu in a 520 x 220 area: opened at the pointer, flipped left and up near the bottom right corner"
        rust={[rust.ContextMenu, rust.Menu]}
        surface="canvas"
      >
        <div style={{ position: "relative", width: 520, height: 220, outline: "1px dashed var(--line)" }}>
          <div style={{ position: "absolute", inset: 0 }}>
            <ContextMenu
              place={{ cursor: { x: 24, y: 20 }, area: { width: 520, height: 220 } }}
              entries={[{ label: "Rename" }, { label: "Duplicate", hovered: true }, { kind: "separator" }, { label: "Remove", danger: true }]}
            />
          </div>
          <div style={{ position: "absolute", inset: 0 }}>
            <ContextMenu
              place={{ cursor: { x: 500, y: 210 }, area: { width: 520, height: 220 } }}
              entries={[{ label: "Split right" }, { label: "Split down" }]}
            />
          </div>
        </div>
      </Item>

      <Item title="Split: vertical and horizontal, ratios" rust={[rust.Split, rust.PaneGrid]} surface="canvas">
        <div className="otl-gallery-split otl-gallery-split--grid">
          <Split axis="vertical" ratios={[3, 2]}>
            <div className="otl-gallery-pane">3/5</div>
            <Split axis="horizontal">
              <div className="otl-gallery-pane">top</div>
              <div className="otl-gallery-pane">bottom</div>
            </Split>
          </Split>
        </div>
      </Item>

      <Item title="Divider: horizontal, vertical" rust={[rust.Divider]}>
        <Divider />
        <div className="otl-gallery-split--divider">
          <span>left</span>
          <Divider direction="vertical" />
          <span>right</span>
        </div>
      </Item>

      <Item
        title="TitleBar: panels on, notifications open, right panel disabled, hovered; no session open, the disabled right panel's tooltip"
        rust={[rust.TitleBar, rust.Divider]}
        surface="chrome"
      >
        <TitleBar title="zsh" leftOpen rightOpen={false} unseenNotifications={3} hovered="settings" />
        <Divider />
        <TitleBar title="nvim" leftOpen={false} rightPanelEnabled={false} focusMode notificationsOpen hovered="search" />
        <Divider />
        <TitleBar leftOpen rightPanelEnabled={false} tooltip="right-panel" hovered="right-panel" />
        <div style={{ height: 24 }} />
      </Item>

      <Item
        title="NotificationList: an error row hovered, a success row that opens, the cross hovered with its tooltip; empty with Clear all disabled"
        rust={[rust.NotificationList]}
        surface="canvas"
      >
        <Line>
          <NotificationList
            title="Notifications"
            clear={{ label: "Clear all" }}
            removeLabel="Remove"
            empty="No notifications"
            rows={[
              { text: "Plugin OpenCode reloaded", age: "just now", success: true, opens: true },
              { text: "Could not stop web-1: the container is busy with another request", age: "3 min ago", hovered: true },
              { text: "Plugin asked to run a command", age: "12 min ago", removeHovered: true, removeTooltipOpen: true },
            ]}
          />
          <NotificationList
            title="Notifications"
            clear={{ label: "Clear all", disabled: true }}
            removeLabel="Remove"
            empty="No notifications"
            rows={[]}
          />
        </Line>
      </Item>

      <Item
        title="ScreenArea: a card centred in a room wider than SCREEN_MIN; a screen in a 360px room keeps 592 and scrolls sideways"
        rust={[rust.ScreenArea]}
        surface="canvas"
      >
        <Line>
          {[640, 360].map((width) => (
            <div key={width} style={{ width, height: 160, display: "flex", outline: "1px dashed var(--line)" }}>
              <ScreenArea>
                <div style={{ padding: "16px 24px", background: "var(--surface-card)", borderRadius: 8 }}>
                  A screen of the main area
                </div>
              </ScreenArea>
            </div>
          ))}
        </Line>
      </Item>
    </Items>
  );
}
