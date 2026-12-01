import { Fragment, type ReactNode } from "react";
import { Divider } from "./Divider";
import "./kit.css";

/** One section of a PanelStack (`StackedSection`). */
export interface StackedSection {
  /** What it draws, usually a PanelSection. */
  view: ReactNode;
  /** Height of the section body while it is open, in pixels: its rows, counted as the app counts them. */
  contentHeight: number;
  /** Whether the section is open. */
  open: boolean;
}

export interface PanelStackProps {
  /** The sections, top to bottom. */
  sections: StackedSection[];
}

/** `panel_section::HEADER_HEIGHT`: the header row with the section padding above and under it (8 + 30 + 8). */
const HEADER_HEIGHT = 8 + 30 + 8;
/** `panel_section::BODY_GAP`: the gap between an open section's header and its body. */
const BODY_GAP = 1;
/** `size::LINE`: the rule between two sections. */
const LINE = 1;

const px = (value: number) => `${value}px`;

/**
 * The height of each section but the last as a CSS length, `100%` being the
 * height of the stack: `share_panel_height` (panel_height.rs) in CSS. The
 * open sections share the free height F by water filling: each body gets
 * min(content, S), where S is the largest of min(s_k, c_k) over the open
 * contents c sorted from small to large, s_k = (F - c_0 - … - c_(k-1)) /
 * (open sections from k on).
 */
function slotHeights(sections: readonly StackedSection[]): string[] {
  const headers = sections.map((section) => (section.open ? HEADER_HEIGHT + BODY_GAP : HEADER_HEIGHT));
  const fixed = headers.reduce((sum, header) => sum + header, 0) + Math.max(sections.length - 1, 0) * LINE;
  const free = `max(0px, 100% - ${px(fixed)})`;
  const contents = sections
    .filter((section) => section.open)
    .map((section) => Math.max(section.contentHeight, 0))
    .sort((a, b) => a - b);
  let prefix = 0;
  const terms = contents.map((content, index) => {
    const term = `min((${free} - ${px(prefix)}) / ${contents.length - index}, ${px(content)})`;
    prefix += content;
    return term;
  });
  const share = terms.length > 0 ? `max(${terms.join(", ")})` : "0px";

  return sections.map((section, index) =>
    section.open ? `calc(${px(headers[index])} + min(${px(Math.max(section.contentHeight, 0))}, ${share}))` : px(headers[index]),
  );
}

/**
 * `PanelStack` (panel_height.rs): the sections of a side panel one under the
 * other, a 1px `line` rule (Divider) between each two, sharing the panel
 * height. A closed section takes its header; open sections take their
 * content height while everything fits, else an equal share of the free
 * height, a section smaller than its share keeping its content height and
 * leaving the rest to the others; each is cut at its share. The last
 * section takes all the height left under the others. Give it a parent of
 * a set height, such as the left panel of OttyWindow.
 */
export function PanelStack({ sections }: PanelStackProps) {
  const heights = slotHeights(sections);
  const last = sections.length - 1;

  return (
    <div className="otl-panel-stack">
      {sections.map((section, index) => (
        <Fragment key={index}>
          {index > 0 ? <Divider /> : null}
          <div
            className={index === last ? "otl-panel-stack__slot otl-panel-stack__slot--last" : "otl-panel-stack__slot"}
            style={index === last ? undefined : { height: heights[index] }}
          >
            {section.view}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
