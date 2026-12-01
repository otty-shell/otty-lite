import { TargetDot, type TargetKind } from "./TargetDot";
import "./kit.css";

export interface SessionGroupProps {
  /** Machine name, e.g. "fedora". */
  name: string;
  target: TargetKind;
  /** Muted note at the right, e.g. "this computer" or "ssh". */
  note?: string;
}

/** `SessionGroup` (session_group.rs): 28px label row: dot, name 12.5 muted, note at the right. */
export function SessionGroup({ name, target, note }: SessionGroupProps) {
  return (
    <div className="otl-session-group">
      <TargetDot kind={target} />
      <span className="otl-session-group__name">{name}</span>
      {note ? <span className="otl-session-group__note">{note}</span> : null}
    </div>
  );
}
