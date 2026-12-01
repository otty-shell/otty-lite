import { VERSION } from "./samples";
import type { ReactNode } from "react";
import { Chip } from "../src/kit/Chip";
import { OttyWindow, type OttyWindowProps } from "../src/kit/OttyWindow";
import { PaneHeader } from "../src/kit/PaneHeader";
import { PanelSection } from "../src/kit/PanelSection";
import { PanelStack } from "../src/kit/PanelStack";
import { SessionGroup } from "../src/kit/SessionGroup";
import { SessionRow } from "../src/kit/SessionRow";
import { Split } from "../src/kit/Split";
import { SplitButton } from "../src/kit/SplitButton";
import { TreeRow } from "../src/kit/TreeRow";
import "./gallery.css";

/** Body of a pane: the canvas, with no terminal in it. */
function PanePlaceholder() {
  return <div className="otl-pane-placeholder" data-lite-terminal-placeholder />;
}

/** A pane of the grid: its header and its terminal. */
function Pane({ program, folder, focused = false, children }: {
  program: string;
  folder: string;
  focused?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="otl-pane">
      <PaneHeader program={program} folder={folder} focused={focused} trailing={<Chip label="fedora" target="local" />} />
      {children ?? <PanePlaceholder />}
    </div>
  );
}

export interface TerminalWindowProps {
  /** The main area; three panes with empty bodies by default. */
  main?: ReactNode;
  overlay?: OttyWindowProps["overlay"];
  /** The All modes menu, open under the switcher. */
  modesMenu?: OttyWindowProps["modesMenu"];
  /** The notifications list, open under the bell. */
  notifications?: OttyWindowProps["notifications"];
}

/**
 * OTTY in Terminal mode as 0.2.0-alpha.1 shows it: Sessions and Launches in
 * the left panel, three panes, the status bar of the focused pane.
 */
export function TerminalWindow({ main, overlay, modesMenu, notifications }: TerminalWindowProps) {
  return (
    <OttyWindow
      title="zsh"
      leftOpen
      rightOpen={false}
      modeSwitcher={{
        tabs: [
          { icon: "mode-terminal", label: "Terminal", active: true },
          { icon: "mode-agents", label: "Agents" },
          { icon: "mode-containers", label: "Containers" },
        ],
        more: { label: "All modes" },
      }}
      left={
        <PanelStack
          sections={[
            {
              open: true,
              contentHeight: 28 + 30,
              view: (
                <PanelSection
                  title="Sessions"
                  open
                  actions={<SplitButton icon="add-tab" label="New session (Ctrl Shift T)" menuLabel="More ways to start a session" />}
                >
                  <SessionGroup name="fedora" target="local" note="this computer" />
                  <SessionRow title="zsh" folder="~" selected closable />
                </PanelSection>
              ),
            },
            {
              open: true,
              contentHeight: 5 * 30,
              view: (
                <PanelSection
                  title="Launches"
                  open
                  grow
                  actions={<SplitButton icon="add-tab" label="Create quick launch" menuLabel="More ways to add" />}
                >
                  <TreeRow label="Servers" caret />
                  <TreeRow label="homelab" depth={1} dot="ssh" />
                  <TreeRow label="build-box" depth={1} dot="ssh" />
                  <TreeRow label="Dev" caret={false} />
                  <TreeRow label="cargo watch" dot="local" />
                </PanelSection>
              ),
            },
          ]}
        />
      }
      main={
        main ?? (
          <Split axis="vertical" ratios={[1, 1]}>
            <Pane program="zsh" folder="~" focused />
            <Split axis="horizontal">
              <Pane program="zsh" folder="~" />
              <Pane program="zsh" folder="~" />
            </Split>
          </Split>
        )
      }
      statusBar={{
        left: [
          { kind: "target", target: "local", name: "fedora", plain: true },
          { kind: "mono", label: "~/…/ottyrun/otty" },
          { kind: "with-keys", label: "Block 1 of 2", keys: ["Ctrl Shift ↑", "Ctrl Shift ↓"] },
        ],
        right: [
          { kind: "text", label: "3 panes" },
          { kind: "text", label: "1 session" },
          { kind: "text", label: `OTTY ${VERSION}` },
        ],
      }}
      overlay={overlay}
      modesMenu={modesMenu}
      notifications={notifications}
    />
  );
}
