import "./kit.css";

export interface DividerProps {
  /** "horizontal" (`divider::horizontal`): a 1px rule as wide as its parent; "vertical" (`divider::vertical`): as high. */
  direction?: "horizontal" | "vertical";
  /**
   * CSS color of a horizontal rule on a surface where `line` does not suit,
   * such as the rules inside a card or a tooltip (`divider::horizontal_in`).
   * A vertical rule is always `line`.
   */
  color?: string;
}

/** `Divider` (divider.rs): the 1px (`size::LINE`) `line` rule between panes, panels and bars. */
export function Divider({ direction = "horizontal", color }: DividerProps) {
  const style = color && direction === "horizontal" ? { background: color } : undefined;

  return <div className={`otl-divider otl-divider--${direction}`} role="separator" style={style} />;
}
