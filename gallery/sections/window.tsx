// Lite Kit: the whole window in Terminal mode, as 0.2.0-alpha.1 shows it.
import { Item, Items } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";
import { TerminalWindow } from "../TerminalWindow";

export const meta = {
  title: "Lite Kit: Terminal mode window",
  order: 150,
  components: ["OttyWindow"],
  rust: [
    rust.OttyWindow.path,
    rust.TitleBar.path,
    rust.PaneGrid.path,
    rust.PanelStack.path,
    rust.ModeMenu.path,
    rust.NotificationList.path,
  ],
  wide: true,
} satisfies SectionMeta;

export default function WindowSection() {
  return (
    <Items>
      <Item
        title="OttyWindow in Terminal mode: Sessions and Launches, three panes, status bar (1200 x 720)"
        rust={[rust.OttyWindow, rust.TitleBar, rust.PaneGrid, rust.PanelStack]}
        surface="canvas"
        plain
      >
        <div className="otl-gallery-window" data-lite-window>
          <TerminalWindow />
        </div>
      </Item>
      <Item
        title="OttyWindow with the All modes menu open under the switcher and the notifications list under the bell"
        rust={[rust.OttyWindow, rust.ModeMenu, rust.NotificationList]}
        surface="canvas"
        plain
      >
        <div className="otl-gallery-window">
          <TerminalWindow
            modesMenu={{
              sections: [
                {
                  label: "Pinned",
                  note: "2 of 4",
                  rows: [
                    { icon: "mode-terminal", name: "Terminal", shortcut: "Ctrl Shift 1" },
                    { icon: "mode-agents", name: "Agents", shortcut: "Ctrl Shift 2", pin: { kind: "pinned", label: "Unpin" } },
                    { icon: "mode-containers", name: "Containers", shortcut: "Ctrl Shift 3", pin: { kind: "pinned", label: "Unpin" } },
                  ],
                },
                {
                  label: "Other modes",
                  rows: [{ icon: "mode-plugins", name: "Plugins", pin: { kind: "unpinned", label: "Pin" }, hovered: true }],
                },
              ],
            }}
            notifications={{
              title: "Notifications",
              clear: { label: "Clear all" },
              removeLabel: "Remove",
              empty: "No notifications",
              rows: [
                { text: "Plugin OpenCode reloaded", age: "just now", success: true },
                { text: "Could not stop web-1: busy", age: "3 min ago" },
              ],
            }}
          />
        </div>
      </Item>
    </Items>
  );
}
