// Lite Terminal: the parts of a pane drawn on their own.
import {
  BlockHeader,
  BlockStatusLine,
  CommandBlock,
  OutcomeIcon,
  Prompt,
  ScrollMark,
  Spinner,
  TerminalLine,
  parseSgr,
} from "../../src/terminal";
import { colorCheck, prompt, typo } from "../recordings";
import { CELL_HEIGHT } from "../../src/terminal/metrics.ts";
import { Item, Items, Line } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Terminal: parts",
  order: 210,
  components: [
    "BlockStatusLine",
    "BlockHeader",
    "CommandBlock",
    "BlockFrame",
    "Prompt",
    "OutcomeIcon",
    "Spinner",
    "ScrollMark",
    "TerminalLine",
  ],
  rust: [
    rust.BlockStatusLine.path,
    rust.BlockHeader.path,
    rust.BlockPaint.path,
    rust.BlockOutcome.path,
    rust.Spinner.path,
    rust.ScrollMark.path,
    rust.TerminalView.path,
    rust.TextRuns.path,
  ],
} satisfies SectionMeta;

const columns = 76;
const colorLines = parseSgr(colorCheck.output);

export default function TerminalPartsSection() {
  return (
    <Items start>
      <Item
        title="BlockStatusLine in the 22 px line of the terminal: ok, failed, running, folded, open with the arrow under the pointer, unknown, narrow (150 px)"
        rust={[rust.BlockStatusLine]}
        surface="terminal"
      >
        <div className="otl-gallery-term-stack">
          <div className="otl-gallery-term-line"><BlockStatusLine outcome="ok" duration="0.0 s" lineHeight={22} /></div>
          <div className="otl-gallery-term-line"><BlockStatusLine outcome="failed" duration="0.8 s" word="exit 127" lineHeight={22} /></div>
          <div className="otl-gallery-term-line"><BlockStatusLine outcome="running" duration="12 s" word="running" lineHeight={22} /></div>
          <div className="otl-gallery-term-line">
            <BlockStatusLine
              outcome="failed"
              duration="0.2 s"
              word="exit 101"
              hiddenLines="20 lines hidden"
              foldArrow={{ isFolded: true }}
              lineHeight={22}
            />
          </div>
          <div className="otl-gallery-term-line">
            <BlockStatusLine outcome="ok" duration="0.3 s" foldArrow={{ isFolded: false, hovered: true }} lineHeight={22} />
          </div>
          <div className="otl-gallery-term-line"><BlockStatusLine outcome="unknown" duration="1 m 12 s" lineHeight={22} /></div>
          <div className="otl-gallery-term-line">
            <BlockStatusLine
              outcome="failed"
              duration="0.2 s"
              word="exit 101"
              hiddenLines="20 lines hidden"
              foldArrow={{ isFolded: true }}
              lineHeight={22}
              width={150}
              style={{ width: 150 }}
            />
          </div>
        </div>
      </Item>

      <Item title="BlockHeader: ok with the button under the pointer, failed, narrow (260 px)" rust={[rust.BlockHeader]} surface="terminal">
        <div className="otl-gallery-term-stack">
          <BlockHeader outcome="ok" command="ls" duration="0.0 s" linesAbove="16 lines above" goToStartHovered />
          <BlockHeader
            outcome="failed"
            command="cargo build --release"
            duration="48.2 s"
            exitCode="exit 101"
            linesAbove="412 lines above"
          />
          <BlockHeader
            outcome="failed"
            command="cargo build --release"
            duration="48.2 s"
            exitCode="exit 101"
            linesAbove="412 lines above"
            width={260}
            style={{ width: 260 }}
          />
        </div>
      </Item>

      <Item
        title="CommandBlock in the flow (drawn by BlockFrame): failed block"
        rust={[rust.BlockPaint]}
        surface="terminal"
        plain
      >
        <div style={{ width: 564 }}>
          <CommandBlock recording={typo} columns={columns} />
        </div>
      </Item>

      <Item title="Prompt in the flow, with typed input and the cursor" rust={[rust.BlockPaint]} surface="terminal" plain>
        <div style={{ width: 564 }}>
          <Prompt prompt={prompt()} input="cargo test" columns={columns} />
        </div>
      </Item>

      <Item title="OutcomeIcon: ok, failed, running, unknown (none)" rust={[rust.BlockOutcome]} surface="terminal">
        <Line>
          <OutcomeIcon outcome="ok" />
          <OutcomeIcon outcome="failed" />
          <OutcomeIcon outcome="running" />
          <OutcomeIcon outcome="unknown" />
        </Line>
      </Item>

      <Item title="Spinner: 32 px (Rust default), 12 px (status line); first frame, CSS turns it" rust={[rust.Spinner]} surface="terminal">
        <Line>
          <Spinner />
          <Spinner size={12} />
        </Line>
      </Item>

      <Item title="ScrollMark: idle (4 px), active (8 px) at the right edge" rust={[rust.ScrollMark]}>
        <Line>
          <div className="otl-term-pane" style={{ width: 160, height: 96 }}>
            <ScrollMark top={16} height={40} />
          </div>
          <div className="otl-term-pane" style={{ width: 160, height: 96 }}>
            <ScrollMark top={40} height={40} active />
          </div>
        </Line>
      </Item>

      <Item
        title="TerminalLine: rows of SGR text on the 7 x 16 px grid (background layer, then text layer), cursor"
        rust={[rust.TerminalView, rust.TextRuns]}
        surface="terminal"
        plain
      >
        <div className="otl-term-pane" style={{ width: 564, height: colorLines.length * CELL_HEIGHT + 8 }}>
          {(["background", "text"] as const).map((layer) =>
            colorLines.map((line, index) => (
              <TerminalLine
                key={`${layer}-${index}`}
                line={line}
                top={4 + index * CELL_HEIGHT}
                layer={layer}
                cursor={index === colorLines.length - 1 ? { column: line.width } : null}
              />
            )),
          )}
        </div>
      </Item>
    </Items>
  );
}
