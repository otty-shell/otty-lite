// Lite Kit: cards, notices and command boxes (card.rs, empty_card.rs,
// action_tile.rs, option_card.rs, floating_note.rs, notice.rs,
// command_box.rs), in the states they draw and with the texts the app gives
// them (crates/app/i18n/src/locales/en.json).
import { ActionTile } from "../../src/kit/ActionTile.tsx";
import { Button } from "../../src/kit/Button.tsx";
import { Card, CardRule } from "../../src/kit/Card.tsx";
import { CommandBox } from "../../src/kit/CommandBox.tsx";
import { EmptyCard, MutedLogo } from "../../src/kit/EmptyCard.tsx";
import { FloatingNote } from "../../src/kit/FloatingNote.tsx";
import { Notice } from "../../src/kit/Notice.tsx";
import { OptionCard } from "../../src/kit/OptionCard.tsx";
import { Segmented } from "../../src/kit/Segmented.tsx";
import { Item, Items, Line } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Kit: cards, notices and command boxes",
  order: 120,
  components: ["Card", "CardRule", "EmptyCard", "MutedLogo", "ActionTile", "OptionCard", "FloatingNote", "Notice", "CommandBox"],
  rust: [
    "crates/ui/kit/src/components/card.rs",
    "crates/ui/kit/src/components/empty_card.rs",
    "crates/ui/kit/src/components/action_tile.rs",
    "crates/ui/kit/src/components/option_card.rs",
    "crates/ui/kit/src/components/floating_note.rs",
    "crates/ui/kit/src/components/notice.rs",
    "crates/ui/kit/src/components/command_box.rs",
  ],
} satisfies SectionMeta;

/** Small muted text, as `small_text(…, text-muted)` draws it. */
function Muted({ children }: { children: string }) {
  return <span style={{ fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-line-height)", color: "var(--text-muted)" }}>{children}</span>;
}

/** A name and a value on one line, the figure of a data card. */
function Figure({ name, value }: { name: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
      <span style={{ fontWeight: 500 }}>{name}</span>
      <span>{value}</span>
    </div>
  );
}

export default function CardsSection() {
  return (
    <Items>
      <Item
        title="Card: titled with a muted line and figures split by CardRule; with a trailing element; without a title"
        rust={[rust.Card, rust.CardRule]}
        surface="canvas"
      >
        <div style={{ display: "grid", gap: 16, width: 420 }}>
          <Card title="Usage" line={<Muted>Updated 2 min ago</Muted>}>
            <div style={{ display: "grid", gap: 12 }}>
              <Figure name="5 hours" value="32 %" />
              <CardRule />
              <Figure name="Weekly" value="61 %" />
            </div>
          </Card>
          <Card title="Tokens" trailing={<Segmented options={["7 days", "30 days"]} selected="30 days" />}>
            <Figure name="Today" value="1.2 M" />
          </Card>
          <Card>
            <Muted>A card without a title starts with its body.</Muted>
          </Card>
        </div>
      </Item>

      <Item title="Card, CardTone::Warning: Needs from you, its rows split by the warning CardRule" rust={[rust.Card, rust.CardRule]} surface="canvas">
        <div style={{ width: 420 }}>
          <Card title="Needs from you" tone="warning">
            <div style={{ display: "grid", gap: 12 }}>
              <span>Codex is not logged in.</span>
              <CardRule tone="warning" />
              <span>The OpenCode plugin is paused after it crashed.</span>
            </div>
          </Card>
        </div>
      </Item>

      <Item
        title="EmptyCard with ActionTiles: the start card (New terminal with its accent icon and Kbd, New launch… under the pointer)"
        rust={[rust.EmptyCard, rust.ActionTile]}
        surface="canvas"
      >
        <EmptyCard
          title="Start a session"
          description="Open a terminal on this computer or run one of your launches."
          logo={<MutedLogo icon="mode-terminal" />}
        >
          <ActionTile icon="plus" label="New terminal" shortcut="Ctrl Shift T" accent />
          <ActionTile icon="plus" label="New launch…" hovered />
        </EmptyCard>
      </Item>

      <Item
        title="EmptyCard with MutedLogo, an ActionTile with a note, CommandBoxes (short; long, scrolled sideways; copy under the pointer)"
        rust={[rust.EmptyCard, rust.MutedLogo, rust.ActionTile, rust.CommandBox]}
        surface="canvas"
      >
        <EmptyCard
          title="Docker or Podman is not installed"
          description="Containers mode shows the containers, images, volumes and networks of a Docker or Podman engine on this computer. Install one of them, then check again."
          logo={<MutedLogo icon="mode-containers" />}
        >
          <div style={{ display: "grid", gap: 12 }}>
            <ActionTile icon="external-link" label="Install Docker" note="docs.docker.com" accent />
            <div style={{ display: "grid", gap: 6 }}>
              <Muted>To start Docker, run this in a terminal</Muted>
              <CommandBox command="sudo systemctl start docker" copyLabel="Copy" copyHovered copyTooltipOpen />
              <Muted>On macOS, open Docker Desktop instead.</Muted>
            </div>
            <CommandBox command="systemctl --user enable --now podman.socket && podman info --format json" copyLabel="Copy" />
            <Line>
              <Button label="Check again" kind="primary" />
            </Line>
          </div>
        </EmptyCard>
      </Item>

      <Item
        title="OptionCard: picked, not picked, off with its reason under the pointer"
        rust={[rust.OptionCard]}
        surface="canvas"
      >
        <div style={{ display: "grid", gap: 8, width: 420, paddingBottom: 28 }}>
          <OptionCard
            label="Log in with Codex"
            line="OTTY keeps this login in its own private folder and runs the official `codex login` there, your profiles stay as they are."
            picked
            pressable
          />
          <OptionCard label="Log in with Claude Code" pressable />
          <OptionCard label="Paste a key" line="An API key of OpenAI" disabledReason="Coming later" tooltipOpen />
        </div>
      </Item>

      <Item title="FloatingNote: the Focus mode note; faded to 50 %" rust={[rust.FloatingNote]}>
        <Line>
          <FloatingNote parts={[{ text: "Focus mode" }, { muted: "Panels are hidden" }, { kbd: "Ctrl Shift F" }, { muted: "to show them" }]} />
          <FloatingNote parts={[{ text: "Focus mode" }, { muted: "Panels are hidden" }]} opacity={0.5} />
        </Line>
      </Item>

      <Item
        title="Notice: error inline; error with the dismiss cross under the pointer and its tooltip; warn; success floating (a toast); long text wraps"
        rust={[rust.Notice]}
        surface="canvas"
      >
        <div style={{ display: "grid", gap: 12, width: 440, paddingBottom: 28 }}>
          <Notice text="This folder no longer exists, so its sessions can not be opened." />
          <Notice text="Could not load this list: connection refused" dismissLabel="Dismiss" dismissHovered dismissTooltipOpen pressable />
          <Notice text="Community: only its author reviewed this plugin." tone="warn" dismissLabel="Dismiss" />
          <Notice text="Plugin OpenCode reloaded" tone="success" floating dismissLabel="Dismiss" />
          <Notice
            text="Plugin OpenCode could not be reloaded: the plugin could not read what it needs, check that its folder is there and try again."
            dismissLabel="Dismiss"
            floating
          />
        </div>
      </Item>
    </Items>
  );
}
