import { Children, Fragment, type ReactNode } from "react";
import { cx } from "./cx";
import "./kit.css";

export interface SplitProps {
  /**
   * The axis of the split line, as in iced's `pane_grid::Axis`: "vertical"
   * puts the children side by side, "horizontal" stacks them.
   */
  axis: "vertical" | "horizontal";
  /** Share of each child; equal shares when left out. */
  ratios?: number[];
  /** Panes or nested Splits; each paints its own background. */
  children: ReactNode;
}

/**
 * The pane grid of the terminal (`ResizableGrid` in split.rs, `pane_grid.rs`
 * of the app): panes with LINE (1px) spacing on a `line` background, so the
 * gaps show as rules. Each line takes a press on itself and SPLIT_GRAB (4)
 * to its right or below it (`grab_zone`), where the pointer is a resize
 * cursor; the other side stays free for a pane's thin scrollbar. Nest
 * Splits for a grid.
 */
export function Split({ axis, ratios, children }: SplitProps) {
  const panes = Children.toArray(children);

  return (
    <div className={cx("otl-split", `otl-split--${axis}`)}>
      {panes.map((pane, index) => (
        <Fragment key={index}>
          {index > 0 ? <span className="otl-split__line" aria-hidden /> : null}
          <div className="otl-split__pane" style={{ flexGrow: ratios?.[index] ?? 1 }}>
            {pane}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
