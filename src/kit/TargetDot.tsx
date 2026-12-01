import "./kit.css";

/** Where a session runs (`TargetKind` in target_dot.rs). */
export type TargetKind = "local" | "ssh" | "prod" | "staging";

export interface TargetDotProps {
  kind: TargetKind;
}

/** `TargetDot` (target_dot.rs): a 7px round dot in the `target-*` color. */
export function TargetDot({ kind }: TargetDotProps) {
  return <span className={`otl-dot otl-dot--${kind}`} aria-hidden />;
}
