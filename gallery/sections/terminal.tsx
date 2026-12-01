// Lite Terminal: panes in each state the terminal widget draws, with the
// gallery's own Recordings (../recordings.ts).
import { TerminalPane, type TerminalBlock } from "../../src/terminal";
import { buildRunning, colorCheck, ls, prompt, testsFailed, testsPassed, typo } from "../recordings";
import { Item, Items } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Terminal: panes",
  order: 200,
  components: ["TerminalPane"],
  rust: [rust.TerminalView.path, rust.BlockPaint.path, rust.RowLayout.path, rust.ScrollMark.path, rust.BlockHeader.path],
} satisfies SectionMeta;

const columns = 76;

const statesPane: TerminalBlock[] = [
  { recording: ls, hovered: true },
  { recording: typo },
  { recording: { ...testsPassed, prompt: prompt({ exit: 127 }) }, folded: true },
  { recording: colorCheck, selected: true },
];
const runningPane: TerminalBlock[] = [{ recording: ls }, { recording: buildRunning }];
const stickyPane: TerminalBlock[] = [{ recording: ls }, { recording: testsPassed }];
const stickyFailedPane: TerminalBlock[] = [{ recording: testsFailed }];

const paneRust = [rust.TerminalView, rust.BlockPaint, rust.RowLayout];

export default function TerminalSection() {
  return (
    <Items start>
      <Item
        title="Hovered ok block (fold arrow), failed block, folded block, selected block, prompt and cursor"
        rust={paneRust}
        surface="terminal"
        plain
      >
        <TerminalPane
          blocks={statesPane}
          prompt={{ prompt: prompt({ cwd: "~" }), input: "cd demo" }}
          rows={17}
          columns={columns}
          focused
        />
      </Item>

      <Item title="Running block with the spinner" rust={[...paneRust, rust.Spinner]} surface="terminal" plain>
        <TerminalPane blocks={runningPane} rows={15} columns={columns} />
      </Item>

      <Item
        title="Sticky header while the start of a block is above the pane, scroll mark"
        rust={[rust.TerminalView, rust.BlockHeader, rust.ScrollMark]}
        surface="terminal"
        plain
      >
        <TerminalPane blocks={stickyPane} prompt={{ prompt: prompt() }} rows={10} columns={columns} />
      </Item>

      <Item
        title="Sticky header of a failed block, scrolled up, button and scroll mark under the pointer"
        rust={[rust.TerminalView, rust.BlockHeader, rust.ScrollMark]}
        surface="terminal"
        plain
      >
        <TerminalPane
          blocks={stickyFailedPane}
          prompt={{ prompt: prompt({ exit: 1 }) }}
          rows={8}
          columns={columns}
          scrollLines={3}
          scrollMarkActive
          headerButtonHovered
        />
      </Item>
    </Items>
  );
}
