// `BlockOutcome` (crates/ui/kit/src/components/block_outcome.rs): the parts
// the status line and the sticky header draw alike.

import type { ReactNode } from "react";
import { CheckGlyph, CrossGlyph } from "./glyph";
import { OUTCOME_ICON } from "./metrics";
import type { BlockState } from "./recording";
import { Spinner } from "./Spinner";

/** How the command of a block ended; the Lite name of the Rust `BlockOutcome`. */
export type BlockOutcome = BlockState;

/** The 12 px icon of `outcome`: the check in `status-ok`, the cross in `status-error`, the spinner; none for `unknown`. */
export function OutcomeIcon({ outcome }: { outcome: BlockOutcome }): ReactNode {
  switch (outcome) {
    case "ok":
      return <CheckGlyph size={OUTCOME_ICON} className="otl-term-outcome otl-term-outcome-ok" />;
    case "failed":
      return <CrossGlyph size={OUTCOME_ICON} className="otl-term-outcome otl-term-outcome-failed" />;
    case "running":
      return <Spinner size={OUTCOME_ICON} />;
    default:
      return null;
  }
}

/** `label`: small UI text on one line. */
export function Label({ children, tone }: { children: ReactNode; tone: "body" | "muted" | "error" }) {
  return <span className={`otl-term-label otl-term-label-${tone}`}>{children}</span>;
}
