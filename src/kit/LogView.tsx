import "./kit.css";

export interface LogViewProps {
  /** The shown lines, oldest first. */
  lines: string[];
  /** Height in px; by default the view fills its parent and the text is cut at the bottom. */
  height?: number;
  /** Scrolled to the end, as while following: the last lines show when they do not all fit. */
  atEnd?: boolean;
}

/**
 * `LogView` (log_view.rs): read-only, selectable mono text, CAPTION 11.5px
 * (`TEXT_SIZE`) on 18px lines (`LINE_HEIGHT`), in text-body on
 * surface-chrome with radius-sm and padding 10 12 (`PADDING_Y`,
 * `PADDING_X`); long lines wrap at any character; the selection in accent
 * at 0.35 (`SELECTION_OPACITY`). Following (`LogViewState`), the last lines
 * stay in view.
 */
export function LogView({ lines, height, atEnd = false }: LogViewProps) {
  return (
    <div className={atEnd ? "otl-log-view is-at-end" : "otl-log-view"} style={height === undefined ? undefined : { height, flex: "none" }}>
      <div className="otl-log-view__clip">
        <div className="otl-log-view__text">
          {lines.map((line, index) => (
            <div key={index} className="otl-log-view__line">
              {line || "\u00a0"}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
