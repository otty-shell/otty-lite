// Lite Kit: dialogs (the card with its title, body and actions, and the
// confirmation built on it), the heading row of a page, and the progress
// bar, day bars and spinner that show amounts and waiting. The texts are
// made up for the gallery.
import { Button } from "../../src/kit/Button.tsx";
import { ConfirmDialog } from "../../src/kit/ConfirmDialog.tsx";
import { DayBars } from "../../src/kit/DayBars.tsx";
import { Dialog } from "../../src/kit/Dialog.tsx";
import { HeadingRow } from "../../src/kit/HeadingRow.tsx";
import { Icon } from "../../src/kit/Icon.tsx";
import { IconButton } from "../../src/kit/IconButton.tsx";
import { ProgressBar } from "../../src/kit/ProgressBar.tsx";
import { Spinner } from "../../src/kit/Spinner.tsx";
import { Switch } from "../../src/kit/Switch.tsx";
import { TextField } from "../../src/kit/TextField.tsx";
import { Item, Items, Line } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Kit: dialogs, headings and progress",
  order: 145,
  components: ["Dialog", "ConfirmDialog", "HeadingRow", "ProgressBar", "DayBars", "Spinner"],
  rust: [
    rust.Dialog.path,
    rust.DialogColumn.path,
    rust.ConfirmDialog.path,
    rust.HeadingRow.path,
    rust.ProgressBar.path,
    rust.DayBars.path,
    rust.Spinner.path,
  ],
} satisfies SectionMeta;

/** Tokens per day of a made-up week; today is Thursday, the days after it have no value yet. */
const week = [1.8, 3.2, 0.4, 2.6, 0, 0, 0].map((value, index) => ({
  value,
  tip: `${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}: ${value}M tokens`,
}));

/** A made-up month of tokens per day. */
const month = Array.from({ length: 30 }, (_, day) => {
  const value = Math.round((1 + Math.sin(day / 3) + (day % 7 === 5 ? 1.5 : 0)) * 10) / 10;
  return { value, tip: `Day ${day + 1}: ${value}M tokens` };
});

const title = (text: string) => <span style={{ fontSize: 20, lineHeight: "28px", fontWeight: 600, color: "var(--text-strong)" }}>{text}</span>;

export default function DialogsSection() {
  return (
    <Items>
      <Item
        title="Dialog: a card with a title and its close cross hovered, a body and actions (drawn without its scrim); wide"
        rust={[rust.Dialog, rust.DialogColumn]}
        surface="canvas"
      >
        <Dialog
          title="Rename profile"
          closeLabel="Close"
          closeHovered
          bare
          actions={
            <>
              <Button label="Cancel" kind="ghost" />
              <Button label="Save" kind="primary" />
            </>
          }
        >
          <TextField label="Name" value="Work" focused />
        </Dialog>
        <Dialog title="About this plugin" width="wide" closeLabel="Close" bare actions={<Button label="Close" />}>
          <span style={{ color: "var(--text-muted)" }}>A wide dialog is 640 px, padding included.</span>
        </Dialog>
      </Item>

      <Item
        title="ConfirmDialog: a question, Confirm hovered; with more lines, an error and an option, the action off"
        rust={[rust.ConfirmDialog, rust.Dialog]}
        surface="canvas"
      >
        <Line>
          <ConfirmDialog
            bare
            title="Remove profile Work?"
            text="Its folder ~/.demo-work stays on this computer."
            cancelLabel="Cancel"
            closeLabel="Close"
            confirmLabel="Remove"
            hovered="confirm"
          />
          <ConfirmDialog
            bare
            title="Remove service api?"
            text="The service is deleted."
            lines={["Its 2 anonymous volumes go with it."]}
            error="It could not be removed: the service is running."
            option={<Switch on label="Stop it first" />}
            cancelLabel="Cancel"
            confirmLabel="Remove"
            confirmDisabled
          />
        </Line>
      </Item>

      <Item
        title="HeadingRow: a logo, the heading and buttons at the end; a long heading next to a button in 360 px"
        rust={[rust.HeadingRow]}
        surface="canvas"
      >
        <div style={{ display: "grid", gap: 16, width: 560, maxWidth: "100%" }}>
          <HeadingRow
            lead={<Icon name="agent-claude-code" size={26} />}
            heading={title("Claude Code")}
            actions={
              <span style={{ display: "flex", gap: 6 }}>
                <IconButton icon="refresh" label="Refresh" />
                <IconButton icon="dots" label="More actions" hovered />
              </span>
            }
          />
          <div style={{ width: 360 }}>
            <HeadingRow
              lead={<Icon name="agent-codex" size={26} />}
              heading={title("Codex (a profile with a very long name)")}
              actions={<Button label="Log in again" size="small" />}
            />
          </div>
        </div>
      </Item>

      <Item title="ProgressBar: 160 px at 32 %, as wide as its parent at 62 %, muted (an older number)" rust={[rust.ProgressBar]}>
        <div style={{ display: "grid", gap: 12, width: 360 }}>
          <ProgressBar fraction={0.32} />
          <ProgressBar fraction={0.62} fillWidth />
          <ProgressBar fraction={0.62} fillWidth muted />
        </div>
      </Item>

      <Item title="DayBars: a week so far with a bar's tooltip; 30 days muted (the last good numbers)" rust={[rust.DayBars]} surface="canvas">
        <div style={{ display: "grid", gap: 40, width: 520, paddingTop: 44 }}>
          <DayBars bars={week} axis={["Mon", "Sun"]} current={3} hovered={1} />
          <DayBars bars={month} axis={["Nov 1", "Nov 30"]} muted />
        </div>
      </Item>

      <Item title="Spinner (kit): 32 px, 16 px; first frame, CSS turns it" rust={[rust.Spinner]}>
        <Line>
          <Spinner />
          <Spinner size={16} />
        </Line>
      </Item>
    </Items>
  );
}
