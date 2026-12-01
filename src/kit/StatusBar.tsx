import { Kbd } from "./Kbd";
import { TargetDot, type TargetKind } from "./TargetDot";
import { cx } from "./cx";
import "./kit.css";

/** One item of the status bar (`StatusItem` in status_bar.rs). */
export type StatusItem =
  /** Muted caption. */
  | { kind: "text"; label: string }
  /** Muted caption in mono, e.g. a folder. */
  | { kind: "mono"; label: string }
  /** Target dot and name; `plain` draws the name in text-body instead of muted. */
  | { kind: "target"; target: TargetKind; name: string; plain?: boolean }
  /** Caption on a 20px surface-overlay button; `hovered` turns it surface-hover. */
  | { kind: "button"; label: string; hovered?: boolean }
  /** Caption in text-body followed by the key hints that act on it, e.g. "Block 1 of 2" [Ctrl Shift ↑] (`WithKeys`). */
  | { kind: "with-keys"; label: string; keys: string[] };

export interface StatusBarProps {
  /**
   * Items at the left. They give way in a narrow bar: the first one that
   * does not fit, STATUS_GAP (18) before the right items, and all after it
   * are left out whole (`left_that_fit`).
   */
  left?: StatusItem[];
  /** Items at the right; they keep their room. */
  right?: StatusItem[];
}

function Item({ item }: { item: StatusItem }) {
  switch (item.kind) {
    case "text":
      return <span className="otl-status-item otl-caption">{item.label}</span>;
    case "mono":
      return <span className="otl-status-item otl-caption is-mono">{item.label}</span>;
    case "target":
      return (
        <span className={cx("otl-status-item otl-status-item--target", item.plain && "is-plain")}>
          <TargetDot kind={item.target} />
          <span className="otl-caption">{item.name}</span>
        </span>
      );
    case "button":
      return (
        <span className={cx("otl-status-item otl-status-button", item.hovered && "is-hovered")} role="button">
          <span className="otl-caption">{item.label}</span>
        </span>
      );
    case "with-keys":
      return (
        <span className="otl-status-item otl-status-item--keys">
          <span className="otl-caption">{item.label}</span>
          {item.keys.map((key) => (
            <Kbd key={key} label={key} />
          ))}
        </span>
      );
  }
}

/**
 * `StatusBar` (status_bar.rs): STATUSBAR (24) high on surface-chrome,
 * padding 0 12 (PADDING_X), items STATUS_GAP (18) apart, caption text.
 */
export function StatusBar({ left = [], right = [] }: StatusBarProps) {
  return (
    <footer className="otl-status-bar">
      <div className="otl-status-bar__group">
        {left.map((item, index) => (
          <Item key={index} item={item} />
        ))}
      </div>
      <div className="otl-status-bar__group otl-status-bar__group--right">
        {right.map((item, index) => (
          <Item key={index} item={item} />
        ))}
      </div>
    </footer>
  );
}
