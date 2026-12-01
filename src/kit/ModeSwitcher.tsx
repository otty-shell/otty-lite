import type { CSSProperties } from "react";
import { Glyph, type KitIcon } from "./Glyph";
import { Tooltip } from "./Tooltip";
import { cx } from "./cx";
import "./kit.css";

export interface ModeTab {
  icon: KitIcon;
  /** Mode name, the tooltip text. */
  label: string;
  /** Shortcut added to the tooltip as "Terminal (Ctrl Shift 1)". */
  shortcut?: string;
  /** The current mode: surface-hover background, accent icon. */
  active?: boolean;
  /** Opened from the All modes menu and not pinned: 1px `line` outline. */
  temporary?: boolean;
  /** Pointer over the tab: the icon turns text-strong. */
  hovered?: boolean;
  tooltipOpen?: boolean;
}

export interface ModeSwitcherMore {
  /** Tooltip text, e.g. "All modes". */
  label: string;
  /** The All modes menu is open: surface-hover background, text-strong icon. */
  open?: boolean;
  hovered?: boolean;
  tooltipOpen?: boolean;
}

export interface ModeSwitcherProps {
  tabs: ModeTab[];
  /** The "⋯" button after the tabs; leave out to hide it. */
  more?: ModeSwitcherMore;
  /**
   * How far the tabs are scrolled sideways, in pixels, when they do not fit
   * (the wheel moved them). Left out, the dock shows the start of the row,
   * scrolled just enough to show the active tab, as after a mode change.
   */
  scroll?: number;
}

/** `TabTone`: the three looks of a tab, hover aside. */
type TabTone = "idle" | "active" | "menu-open";

/** Gap between tabs and between the last tab and More (`TAB_GAP`, mode_dock.rs). */
const TAB_GAP = 2;
/** `size::MODE_TAB_WIDTH`. */
const TAB_WIDTH = 30;
/** From one tab to the next (`TAB_STRIDE`). */
const TAB_STRIDE = TAB_WIDTH + TAB_GAP;

function Tab({ icon, name, hint, tone, temporary, hovered, tooltipOpen }: {
  icon: KitIcon;
  /** Mode name, kept as `data-mode` so a Scene can point at the tab. */
  name: string;
  hint: string;
  tone: TabTone;
  temporary: boolean;
  hovered: boolean;
  tooltipOpen: boolean;
}) {
  const tab = (
    <span
      className={cx("otl-mode-tab", `otl-mode-tab--${tone}`, temporary && "is-temporary", hovered && "is-hovered")}
      role="tab"
      aria-selected={tone === "active"}
      aria-label={hint}
      data-mode={name}
    >
      <Glyph name={icon} size={16} />
    </span>
  );

  return (
    <Tooltip label={hint} open={tooltipOpen}>
      {tab}
    </Tooltip>
  );
}

const px = (value: number) => `${value}px`;

/**
 * `ModeSwitcher` (mode_switcher.rs): icon tabs MODE_TAB_WIDTH x
 * MODE_TAB_HEIGHT (30x26), 16px icons, radius-sm, in a surface-raised group
 * with GROUP_PADDING (3) and radius-md. Idle: no background, text-muted icon;
 * active: surface-hover, accent icon; the open "⋯": surface-hover,
 * text-strong; a temporary tab has a 1px `line` outline (OUTLINE_WIDTH); a
 * hovered icon turns text-strong.
 *
 * The tabs lie in a `ModeDock` (mode_dock.rs): no tab and not "⋯" ever
 * shrinks. When the tabs do not fit they scroll sideways, TAB_GAP (2) apart,
 * under "⋯", which stays at the right end over a cover of the group color
 * (its gap included); the row ends in a free space as wide as a tab so the
 * last tab can come out from under it. A FADE_WIDTH (12, space-4) fade into
 * the group color marks each cut edge (`cut_edges`).
 */
export function ModeSwitcher({ tabs, more, scroll }: ModeSwitcherProps) {
  const count = tabs.length;
  const covered = more ? TAB_STRIDE : 0;
  // The row: the tabs, then a free space as wide as a tab after a gap.
  const content = count * TAB_WIDTH + Math.max(count - 1, 0) * TAB_GAP + covered;
  const active = tabs.findIndex((tab) => tab.active);
  // `100%` is the width of the dock: the room the tabs get.
  const overflow = `max(0px, ${px(content)} - 100%)`;
  const offset =
    scroll !== undefined
      ? `clamp(0px, ${px(scroll)}, ${overflow})`
      : active < 0
        ? "0px"
        : // `keep_active_in_view`: just enough to show the active tab left of "⋯".
          `max(0px, ${px(active * TAB_STRIDE + TAB_WIDTH + covered)} - 100%)`;
  const dock = {
    "--mode-dock-content": px(content),
    "--mode-dock-offset": offset,
    "--mode-dock-covered": px(covered),
  } as CSSProperties;
  const hints = (tab: ModeTab) => (tab.shortcut ? `${tab.label} (${tab.shortcut})` : tab.label);
  const hinted = tabs.findIndex((tab) => tab.tooltipOpen);

  return (
    <div className="otl-mode-switcher" role="tablist">
      <div className="otl-mode-dock" style={dock}>
        <div className="otl-mode-dock__view">
          <div className="otl-mode-dock__tabs">
            {tabs.map((tab) => (
              <Tab
                key={tab.label}
                icon={tab.icon}
                name={tab.label}
                hint={hints(tab)}
                tone={tab.active ? "active" : "idle"}
                temporary={tab.temporary ?? false}
                hovered={tab.hovered ?? false}
                tooltipOpen={false}
              />
            ))}
            {more ? <span className="otl-mode-dock__room" aria-hidden /> : null}
          </div>
        </div>
        <span className="otl-mode-dock__fade otl-mode-dock__fade--left" aria-hidden />
        <span className="otl-mode-dock__fade otl-mode-dock__fade--right" aria-hidden />
        {hinted >= 0 ? (
          // The tooltip of a tab, out of the clipped row: over the tab where it is scrolled to.
          <span
            className="otl-mode-dock__hint"
            style={{ left: `calc(${px(hinted * TAB_STRIDE)} - var(--mode-dock-offset))` }}
            aria-hidden
          >
            <Tooltip label={hints(tabs[hinted])} open>
              <span className="otl-mode-dock__hint-box" />
            </Tooltip>
          </span>
        ) : null}
        {more ? (
          <span className="otl-mode-dock__more">
            <Tab
              icon="dots"
              name={more.label}
              hint={more.label}
              tone={more.open ? "menu-open" : "idle"}
              temporary={false}
              hovered={more.hovered ?? false}
              tooltipOpen={more.tooltipOpen ?? false}
            />
          </span>
        ) : null}
      </div>
    </div>
  );
}
