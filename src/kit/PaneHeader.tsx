import type { ReactNode } from "react";
import { cx } from "./cx";
import "./kit.css";

export interface PaneHeaderProps {
  /** Program, e.g. "zsh". */
  program: string;
  /** Folder in mono, e.g. "~". */
  folder?: string;
  /** The focused pane: surface-header background, text-strong program. */
  focused?: boolean;
  /** Element at the right, e.g. a Chip with the machine. */
  trailing?: ReactNode;
}

/** `PaneHeader` (pane_header.rs): 30px bar above a pane, padding 0 12, small text. */
export function PaneHeader({ program, folder, focused = false, trailing }: PaneHeaderProps) {
  return (
    <div className={cx("otl-pane-header", focused && "is-focused")}>
      <div className="otl-pane-header__texts">
        <span className="otl-pane-header__program">{program}</span>
        {folder ? <span className="otl-pane-header__folder">{folder}</span> : null}
      </div>
      {trailing}
    </div>
  );
}
