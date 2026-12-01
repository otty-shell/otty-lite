// Lite Kit: the same views, at the same sizes, as the iced reference pictures
// drawn with iced_test from otty-ui-kit, so the
// two can be compared picture by picture.
import { VERSION } from "../samples";
import type { ReactNode } from "react";
import { Chip } from "../../src/kit/Chip.tsx";
import { Divider } from "../../src/kit/Divider.tsx";
import { IconButton } from "../../src/kit/IconButton.tsx";
import { Kbd } from "../../src/kit/Kbd.tsx";
import { Menu } from "../../src/kit/Menu.tsx";
import { ModeSwitcher } from "../../src/kit/ModeSwitcher.tsx";
import { TitleBar } from "../../src/kit/OttyWindow.tsx";
import { PaneHeader } from "../../src/kit/PaneHeader.tsx";
import { PanelSection } from "../../src/kit/PanelSection.tsx";
import { SessionGroup } from "../../src/kit/SessionGroup.tsx";
import { SessionRow } from "../../src/kit/SessionRow.tsx";
import { SplitButton } from "../../src/kit/SplitButton.tsx";
import { StatusBar } from "../../src/kit/StatusBar.tsx";
import { TreeRow } from "../../src/kit/TreeRow.tsx";
import { Item, Items, type Surface } from "../Item";
import { rust, type RustRef } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Kit: iced reference views",
  order: 160,
  components: [
    "TitleBar",
    "Divider",
    "ModeSwitcher",
    "PanelSection",
    "SessionGroup",
    "SessionRow",
    "TreeRow",
    "SplitButton",
    "PaneHeader",
    "Chip",
    "StatusBar",
    "Menu",
    "Kbd",
    "IconButton",
  ],
  rust: [
    rust.TitleBar.path,
    rust.ModeSwitcher.path,
    rust.PanelSection.path,
    rust.SessionRow.path,
    rust.TreeRow.path,
    rust.PaneHeader.path,
    rust.StatusBar.path,
    rust.Menu.path,
    rust.Kbd.path,
    rust.Chip.path,
    rust.IconButton.path,
    rust.SplitButton.path,
  ],
  wide: true,
} satisfies SectionMeta;

function Frame({ name, width, height, surface, rust: refs, children }: {
  name: string;
  width: number;
  height: number;
  surface: Exclude<Surface, "terminal">;
  rust: RustRef[];
  children: ReactNode;
}) {
  return (
    <Item title={`${name} (${width} x ${height})`} rust={refs} surface={surface} plain>
      <div className="otl-reference" data-reference={name} style={{ width, height }}>
        {children}
      </div>
    </Item>
  );
}

const split = (menuOpen: boolean) => <SplitButton icon="add-tab" label="New" menuLabel="Menu" menuOpen={menuOpen} />;

export default function ReferenceSection() {
  return (
    <Items start>
      <Frame name="titlebar" width={1200} height={39} surface="chrome" rust={[rust.TitleBar, rust.Divider]}>
        <TitleBar title="zsh" leftOpen unseenNotifications={3} />
        <Divider />
      </Frame>
      <Frame
        name="left-panel"
        width={260}
        height={520}
        surface="panel"
        rust={[rust.ModeSwitcher, rust.PanelSection, rust.SessionGroup, rust.SessionRow, rust.TreeRow, rust.SplitButton]}
      >
        <div className="otl-window__switcher">
          <ModeSwitcher
            tabs={[
              { icon: "mode-terminal", label: "Terminal", active: true },
              { icon: "mode-agents", label: "Agents" },
              { icon: "mode-containers", label: "Containers", temporary: true },
            ]}
            more={{ label: "All modes" }}
          />
        </div>
        <PanelSection title="Sessions" open actions={split(false)}>
          <SessionGroup name="fedora" target="local" note="this computer" />
          <SessionRow title="zsh" folder="~" selected />
          <SessionRow title="nvim" folder="~/projects/otty" state={{ word: "editor", tone: "muted" }} />
          <SessionGroup name="prod-db" target="ssh" note="ssh" />
          <SessionRow title="bash" folder="/var/log" />
        </PanelSection>
        <Divider />
        <PanelSection title="Launches" open grow actions={split(true)}>
          <TreeRow label="Servers" caret />
          <TreeRow label="prod-db" depth={1} dot="ssh" state="running" />
          <TreeRow label="staging" depth={1} dot="ssh" selected />
          <TreeRow label="Build" caret={false} hovered />
          <TreeRow label="cargo test" dot="local" />
        </PanelSection>
        <Divider />
        <PanelSection title="Files" note={12} />
      </Frame>
      <Frame name="pane-headers" width={600} height={61} surface="canvas" rust={[rust.PaneHeader, rust.Chip]}>
        <PaneHeader program="zsh" folder="~" focused trailing={<Chip label="fedora" target="local" />} />
        <Divider />
        <PaneHeader program="htop" folder="~/projects" trailing={<Chip label="fedora" target="local" />} />
      </Frame>
      <Frame name="statusbar" width={1200} height={24} surface="chrome" rust={[rust.StatusBar]}>
        <StatusBar
          left={[
            { kind: "target", target: "local", name: "fedora", plain: true },
            { kind: "mono", label: "~/…/ottyrun/otty" },
            { kind: "with-keys", label: "Block 1 of 2", keys: ["Ctrl Shift ↑", "Ctrl Shift ↓"] },
          ]}
          right={[
            { kind: "text", label: "3 panes" },
            { kind: "button", label: "1 session" },
            { kind: "text", label: `OTTY ${VERSION}` },
          ]}
        />
      </Frame>
      <Frame name="menu" width={280} height={260} surface="canvas" rust={[rust.Menu]}>
        <div style={{ padding: 20 }}>
          <Menu
            entries={[
              { kind: "heading", label: "Launch" },
              { label: "Kill", active: true },
              { label: "Edit", shortcut: "Ctrl E" },
              { label: "Rename" },
              { label: "Duplicate (disabled)", disabled: true },
              { kind: "separator" },
              { label: "Remove", danger: true },
            ]}
          />
        </div>
      </Frame>
      <Frame
        name="controls"
        width={700}
        height={110}
        surface="panel"
        rust={[rust.Kbd, rust.Chip, rust.IconButton, rust.SplitButton]}
      >
        <div className="otl-reference-controls">
          <div className="otl-reference-controls__row">
            <Kbd label="Ctrl Shift K" />
            <Chip label="fedora" target="local" note="this computer" />
            <Chip label="~/projects/otty" mono />
            <Chip label="compose: web" clearLabel="Show all containers" />
          </div>
          <div className="otl-reference-controls__row">
            <IconButton icon="settings" label="x" />
            <IconButton icon="panel-left" label="x" tone="accent" />
            <IconButton icon="trash" label="x" tone="danger" />
            <IconButton icon="panel-right" label="x" disabled />
            <IconButton icon="plus" label="x" size="small" />
            <IconButton icon="plus" label="x" size="tiny" />
            <IconButton icon="bell" label="x" badge={120} />
            {split(false)}
            {split(true)}
          </div>
        </div>
      </Frame>
    </Items>
  );
}
