// Lite Kit: the small building blocks the components and screens are made
// of: text styles, the cut line, letter icons, icon chips, surfaces and the
// thin scrollbar.
import { BodyText } from "../../src/kit/BodyText.tsx";
import { EllipsisText } from "../../src/kit/EllipsisText.tsx";
import { IconChip, IconChips } from "../../src/kit/IconChip.tsx";
import { LetterIcon } from "../../src/kit/LetterIcon.tsx";
import { Scrollbar } from "../../src/kit/Scrollbar.tsx";
import { SmallText } from "../../src/kit/SmallText.tsx";
import { Surface } from "../../src/kit/Surface.tsx";
import { Item, Items, Line } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Kit: text and primitives",
  order: 105,
  components: ["SmallText", "BodyText", "EllipsisText", "LetterIcon", "IconChip", "IconChips", "Surface", "Scrollbar"],
  rust: [
    rust.SmallText.path,
    rust.BodyText.path,
    rust.EllipsisText.path,
    rust.LetterIcon.path,
    rust.IconChip.path,
    rust.Surface.path,
    rust.Scrollbar.path,
  ],
} satisfies SectionMeta;

const LONG = "Claude Code (a very long name of a profile for client work)";

export default function PrimitivesSection() {
  return (
    <Items>
      <Item title="SmallText (12/16) and BodyText (13/20): muted hint, error, body, medium name" rust={[rust.SmallText, rust.BodyText]}>
        <SmallText color="var(--text-muted)">Leave empty to use the default</SmallText>
        <SmallText color="var(--status-error)">The port must be a number</SmallText>
        <BodyText color="var(--text-muted)">Looking for agents…</BodyText>
        <BodyText color="var(--text-strong)" font="ui-medium">
          5 hours
        </BodyText>
      </Item>

      <Item title="EllipsisText: fits, cut in 180 px, shrunk next to a note, link hovered" rust={[rust.EllipsisText]}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, width: 180 }}>
          <EllipsisText text="redis" size={13} color="var(--text-body)" />
          <EllipsisText text="a-container-with-a-very-long-name-that-ends-with-an-ellipsis" size={13} color="var(--text-body)" />
          <div style={{ display: "flex", gap: 6 }}>
            <EllipsisText text="cargo build --release --workspace" size={13} font="mono" color="var(--text-strong)" shrink={90} />
            <EllipsisText text="412 lines above" size={12} color="var(--text-muted)" shrink={0} />
          </div>
          <EllipsisText text="otty-site-web-1" size={13} link hovered />
        </div>
      </Item>

      <Item title="LetterIcon: 16 px and 26 px, a name with no letter" rust={[rust.LetterIcon]}>
        <Line>
          <LetterIcon name="api.example.com" />
          <LetterIcon name="  _mistral" />
          <LetterIcon name="example" edge={26} />
          <LetterIcon name="--" edge={26} color="var(--text-muted)" />
        </Line>
      </Item>

      <Item title="IconChip in IconChips (320 px): idle, hovered, a long name cut; chips wrap whole" rust={[rust.IconChip]}>
        <div style={{ width: 320 }}>
          <IconChips>
            <IconChip icon="agent-claude-code" label="Claude Code" />
            <IconChip icon="agent-claude-code" label="Claude Code (Work)" hovered />
            <IconChip icon="agent-codex" label={LONG} />
          </IconChips>
        </div>
      </Item>

      <Item title="Surface: chrome, panel, canvas" rust={[rust.Surface]}>
        <Line>
          {(["chrome", "panel", "canvas"] as const).map((kind) => (
            <div key={kind} style={{ width: 120, height: 48, border: "1px solid var(--line)" }}>
              <Surface surface={kind}>
                <div style={{ padding: 8 }}>{kind}</div>
              </Surface>
            </div>
          ))}
        </Line>
      </Item>

      <Item title="Scrollbar: vertical idle, vertical hovered, both ways" rust={[rust.Scrollbar]} surface="canvas">
        <Line>
          {[
            { key: "idle", direction: "vertical" as const, vertical: { start: 0, length: 0.35 } },
            { key: "hovered", direction: "vertical" as const, vertical: { start: 0.4, length: 0.35 }, hovered: "vertical" as const },
            {
              key: "both",
              direction: "both" as const,
              vertical: { start: 0.2, length: 0.5 },
              horizontal: { start: 0.1, length: 0.6 },
            },
          ].map(({ key, ...bar }) => (
            <div key={key} style={{ width: 140, height: 96, border: "1px solid var(--line)" }}>
              <Scrollbar {...bar} className="otl-gallery-scroll">
                <div style={{ padding: "4px 8px", whiteSpace: "nowrap" }}>
                  {Array.from({ length: 8 }, (_, row) => (
                    <div key={row}>Row {row + 1} of a long list</div>
                  ))}
                </div>
              </Scrollbar>
            </div>
          ))}
        </Line>
      </Item>
    </Items>
  );
}
