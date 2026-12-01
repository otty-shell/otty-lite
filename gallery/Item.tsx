import type { ReactNode } from "react";
import type { RustRef } from "./rust";
import "./gallery.css";

export type Surface = "panel" | "canvas" | "chrome" | "terminal";

export interface ItemProps {
  /** What the item shows: the Lite component and its states. */
  title: string;
  /** The Rust originals, captioned under the item. */
  rust: readonly RustRef[];
  /** Background of the stage. Default "panel". */
  surface?: Surface;
  /** No padding and no gap: the content is a frame of its own size (a window, a pane, a reference view). */
  plain?: boolean;
  children: ReactNode;
}

/** One gallery item: its title, the stage with the Lite component, and the Rust item and file under it. */
export function Item({ title, rust, surface = "panel", plain = false, children }: ItemProps) {
  const stage = ["otl-gallery-item__stage", `otl-gallery-surface--${surface}`];
  if (plain) stage.push("otl-gallery-item__stage--plain");

  return (
    <figure className="otl-gallery-item">
      <h3 className="otl-gallery-item__title">{title}</h3>
      <div className={stage.join(" ")}>{children}</div>
      <figcaption>
        <ul className="otl-gallery-item__rust">
          {rust.map((item) => (
            <li key={`${item.name} ${item.path}`}>
              <b>{item.name}</b> {item.path}
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

/** Items of a section, one under the other. */
export function Items({ children, start = false }: { children: ReactNode; start?: boolean }) {
  return <div className={`otl-gallery-items${start ? " otl-gallery-items--start" : ""}`}>{children}</div>;
}

/** Components side by side on one line of a stage. */
export function Line({ children }: { children: ReactNode }) {
  return <div className="otl-gallery-line">{children}</div>;
}
