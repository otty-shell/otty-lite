// Lite Kit: the OTTY icons of assets/svg (generated from the otty checkout),
// the agent logos among them (agent-claude-code, agent-codex, as the app draws them),
// the icons of src/assets/icons that otty does not have yet (mode-git, mode-kubernetes)
// and the glyphs the kit draws itself.
import { icons, type IconName } from "../../src/generated/icons.ts";
import { Glyph, type GlyphName } from "../../src/kit/Glyph.tsx";
import { Icon } from "../../src/kit/Icon.tsx";
import { Item, Items } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Kit: icons and glyphs",
  order: 110,
  components: ["Icon", "Glyph"],
  rust: [rust.Icon.path, rust.Glyph.path],
} satisfies SectionMeta;

const iconNames = Object.keys(icons).sort() as IconName[];
const glyphNames: GlyphName[] = ["caret-closed", "caret-open", "cross", "dots", "sort-up", "sort-down", "check", "ring", "pin", "pin-filled"];
/** The mode icons side by side: otty's three and the two of the planned modes that otty does not have yet. */
const modeIcons: IconName[] = ["mode-terminal", "mode-containers", "mode-agents", "mode-git", "mode-kubernetes"];

export default function IconsSection() {
  return (
    <Items>
      <Item
        title={`Icon: the ${iconNames.length} icons of assets/svg and src/assets/icons (not in otty yet), 16 px`}
        rust={[rust.Icon]}
      >
        <div className="otl-gallery-icons">
          {iconNames.map((name) => (
            <div className="otl-gallery-icon" key={name}>
              <Icon name={name} size={16} />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </Item>

      <Item title="Icon: the mode icons at 16, 24 and 48 px; mode-git and mode-kubernetes are not in otty yet" rust={[rust.Icon]}>
        <div className="otl-gallery-icons" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
          {modeIcons.map((name) => (
            <div className="otl-gallery-icon" key={name} data-mode-icon={name}>
              <Icon name={name} size={16} />
              <Icon name={name} size={24} />
              <Icon name={name} size={48} />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </Item>

      <Item title="Icon: the agent logos at 14, 26 and 48 px (TreeRow, the dashboard header)" rust={[rust.Icon]}>
        <div className="otl-gallery-icons" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
          {(["agent-claude-code", "agent-codex"] as IconName[]).map((name) => (
            <div className="otl-gallery-icon" key={name}>
              <Icon name={name} size={14} />
              <Icon name={name} size={26} />
              <Icon name={name} size={48} />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </Item>

      <Item title="Glyph: the kit's own shapes, 12 px and 16 px; the last pair tinted accent (glyph::tinted)" rust={[rust.Glyph]}>
        <div className="otl-gallery-icons">
          {glyphNames.map((name) => (
            <div className="otl-gallery-icon" key={name}>
              <Glyph name={name} size={12} />
              <Glyph name={name} size={16} />
              <Glyph name={name} size={16} color="var(--accent)" />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </Item>
    </Items>
  );
}
