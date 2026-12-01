import type { CSSProperties, ReactNode } from "react";
import { Divider } from "./Divider";
import { IconButton } from "./IconButton";
import { ModeMenu, type ModeMenuProps } from "./ModeMenu";
import { ModeSwitcher, type ModeSwitcherProps } from "./ModeSwitcher";
import { NotificationList, type NotificationListProps } from "./NotificationList";
import { StatusBar, type StatusBarProps } from "./StatusBar";
import { TitleSearch } from "./TitleSearch";
import { cx } from "./cx";
import "./kit.css";

/** The buttons of the title bar, to mark one as hovered or show its tooltip. */
export type TitleBarButton =
  | "left-panel"
  | "search"
  | "right-panel"
  | "focus-mode"
  | "notifications"
  | "settings"
  | "fullscreen"
  | "minimize"
  | "close";

export interface TitleBarProps {
  /**
   * Title of the active tab in the search button, e.g. "zsh". Left out (no
   * tab open), the button reads "Search launches and actions"
   * (`TitleSearchNoSessions`).
   */
  title?: string;
  /** Command palette shortcut (`AppShortcut::CommandPalette`). */
  searchShortcut?: string;
  /** The left panel is shown: its toggle is accent. */
  leftOpen?: boolean;
  /** The right panel is shown: its toggle is accent. */
  rightOpen?: boolean;
  /** The mode has a right panel; without one its toggle is disabled. */
  rightPanelEnabled?: boolean;
  /** Focus mode is on: its toggle is accent. */
  focusMode?: boolean;
  /** The notifications list is open: the bell is accent. */
  notificationsOpen?: boolean;
  /** Badge count on the bell. */
  unseenNotifications?: number;
  hovered?: TitleBarButton;
  tooltip?: TitleBarButton;
}

/**
 * The title bar of the app (crates/app/otty/src/frame/title_bar/view.rs):
 * TITLEBAR (38) on surface-chrome (`Surface::Chrome`), padding 0 6
 * (space-2), items 4 (space-1) apart: the left panel toggle, the
 * TitleSearch centred in the room left, then the right panel toggle, focus
 * mode, the bell with its badge, Settings, a 6 (space-2) space and the
 * window buttons. Medium IconButtons; a toggle is accent while what it
 * shows is on. Tooltips are the en strings with the Linux shortcuts.
 */
export function TitleBar({
  title,
  searchShortcut = "Ctrl Shift K",
  leftOpen = true,
  rightOpen = false,
  rightPanelEnabled = true,
  focusMode = false,
  notificationsOpen = false,
  unseenNotifications = 0,
  hovered,
  tooltip,
}: TitleBarProps) {
  const state = (id: TitleBarButton) => ({ hovered: hovered === id, tooltipOpen: tooltip === id });

  return (
    <header className="otl-title-bar">
      <IconButton
        icon="panel-left"
        label="Left panel (Ctrl Shift B)"
        tone={leftOpen ? "accent" : "default"}
        {...state("left-panel")}
      />
      <div className="otl-title-bar__center">
        <TitleSearch title={title ?? "Search launches and actions"} shortcut={searchShortcut} hovered={hovered === "search"} />
      </div>
      <div className="otl-title-bar__controls">
        <IconButton
          icon="panel-right"
          label={rightPanelEnabled ? "Right panel (Ctrl Shift O)" : "Right panel: not used in this mode"}
          tone={rightOpen ? "accent" : "default"}
          disabled={!rightPanelEnabled}
          {...state("right-panel")}
        />
        <IconButton
          icon="focus-mode"
          label="Focus mode (Ctrl Shift F)"
          tone={focusMode ? "accent" : "default"}
          {...state("focus-mode")}
        />
        <IconButton
          icon="bell"
          label="Notifications"
          tone={notificationsOpen ? "accent" : "default"}
          badge={unseenNotifications}
          {...state("notifications")}
        />
        <IconButton icon="sidebar-settings" label="Settings (Ctrl ,)" {...state("settings")} />
        <span className="otl-title-bar__gap" />
        <IconButton icon="fullscreen" label="Maximize" {...state("fullscreen")} />
        <IconButton icon="tray" label="Minimize" {...state("minimize")} />
        <IconButton icon="window_close" label="Close window" {...state("close")} />
      </div>
    </header>
  );
}

export interface OttyWindowProps extends TitleBarProps {
  /** The mode switcher at the top of the left panel. */
  modeSwitcher: ModeSwitcherProps;
  /** Content of the left panel under the mode switcher (sections, or a PanelStack). */
  left?: ReactNode;
  /** The main area (panes, a ScreenArea with a card or a page). */
  main?: ReactNode;
  /** Content of the right panel, drawn while `rightOpen`. */
  right?: ReactNode;
  statusBar: StatusBarProps;
  /**
   * The All modes menu, open under the switcher: MENU_TOP (42) under the
   * title bar line and MENU_LEFT (8) from the window edge
   * (features/modes/.../view/mode_menu.rs).
   */
  modesMenu?: ModeMenuProps;
  /**
   * The notifications list, open under the bell: LIST_TOP (4) under the
   * title bar line and LIST_RIGHT (8) from the window edge
   * (features/notifications/.../view/notification_list.rs).
   */
  notifications?: NotificationListProps;
  /**
   * Layers over the main area of the app, the whole width between the title
   * bar line and the status bar (`over_main_area`), such as a ContextMenu.
   */
  overlay?: ReactNode;
  /**
   * A dialog of the mode with its scrim. It lies over the same area as
   * `overlay` (a dialog lies in the main area, so the window buttons stay
   * usable under it), over `overlay` and under the modes menu and the
   * notifications list.
   */
  modal?: ReactNode;
  /**
   * Width of each side panel. The app opens them at 16% of the window
   * (`SIDE_PANEL_MIN_RATIO`), which is the default here.
   */
  leftWidth?: string | number;
  rightWidth?: string | number;
  className?: string;
  style?: CSSProperties;
}

const cssLength = (value: string | number) => (typeof value === "number" ? `${value}px` : value);

/**
 * The OTTY window (crates/app/otty/src/view.rs): the title bar and the 1px
 * `line` rule under it; the panels (frame/sidebar/view/panels.rs: a pane
 * grid with LINE (1) spacing, the left panel on surface-panel with the mode
 * switcher row, padding 8 8 4 8, the main area, clipped, and the right
 * panel); the status bar. Between the panels the 1px gap shows the window
 * background (surface-canvas): `ResizableGrid` draws a split in `line` only
 * while the pointer is on it. It fills its parent; give the parent a size.
 */
export function OttyWindow({
  modeSwitcher,
  left,
  main,
  right,
  statusBar,
  modesMenu,
  notifications,
  overlay,
  modal,
  leftWidth = "16%",
  rightWidth = "16%",
  className,
  style,
  ...titleBar
}: OttyWindowProps) {
  const leftOpen = titleBar.leftOpen ?? true;
  const rightOpen = (titleBar.rightOpen ?? false) && (titleBar.rightPanelEnabled ?? true);
  const notificationsOpen = notifications !== undefined || (titleBar.notificationsOpen ?? false);

  return (
    <div className={cx("otl-root otl-window", className)} style={style}>
      <TitleBar {...titleBar} notificationsOpen={notificationsOpen} />
      <Divider />
      <div className="otl-window__panels">
        {leftOpen ? (
          <>
            <aside className="otl-window__side" style={{ width: cssLength(leftWidth) }}>
              <div className="otl-window__switcher">
                <ModeSwitcher {...modeSwitcher} more={modeSwitcher.more && { ...modeSwitcher.more, open: modeSwitcher.more.open ?? modesMenu !== undefined }} />
              </div>
              <div className="otl-window__left">{left}</div>
            </aside>
            <span className="otl-window__split" aria-hidden />
          </>
        ) : null}
        <main className="otl-window__main">{main}</main>
        {rightOpen ? (
          <>
            <span className="otl-window__split" aria-hidden />
            <aside className="otl-window__side" style={{ width: cssLength(rightWidth) }}>
              {right}
            </aside>
          </>
        ) : null}
        {/* The layers of view.rs, bottom to top: the mode overlays (menus, dialogs), the modes menu, the list. */}
        {overlay ? <div className="otl-window__overlay">{overlay}</div> : null}
        {modal ? <div className="otl-window__modal">{modal}</div> : null}
        {modesMenu ? (
          <div className="otl-window__modes-menu">
            <ModeMenu {...modesMenu} />
          </div>
        ) : null}
        {notifications ? (
          <div className="otl-window__notifications">
            <NotificationList {...notifications} />
          </div>
        ) : null}
      </div>
      <StatusBar {...statusBar} />
    </div>
  );
}
