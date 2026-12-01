// Lite Kit: the form fields (text, segmented choice, tokens, mappings, a
// select with notes), the progress line and the form page they sit in, in
// the states they draw. The sample values are made up for the gallery.
import type { ReactNode } from "react";
import { Button } from "../../src/kit/Button.tsx";
import { FormPage, FormSection } from "../../src/kit/FormPage.tsx";
import { MappingField } from "../../src/kit/MappingField.tsx";
import { NoteSelect } from "../../src/kit/NoteSelect.tsx";
import { ProgressLine } from "../../src/kit/ProgressLine.tsx";
import { Segmented } from "../../src/kit/Segmented.tsx";
import { FieldLabel, InputBox, TextField } from "../../src/kit/TextField.tsx";
import { TokenField } from "../../src/kit/TokenField.tsx";
import { Item, Items, Line } from "../Item";
import { rust } from "../rust";
import type { SectionMeta } from "../sections";

export const meta = {
  title: "Lite Kit: forms",
  order: 140,
  components: [
    "TextField",
    "FieldLabel",
    "InputBox",
    "Segmented",
    "TokenField",
    "MappingField",
    "NoteSelect",
    "ProgressLine",
    "FormPage",
    "FormSection",
  ],
  rust: [
    rust.TextField.path,
    rust.FieldChrome.path,
    rust.SuggestionInput.path,
    rust.Segmented.path,
    rust.TokenField.path,
    rust.MappingField.path,
    rust.NoteSelect.path,
    rust.ProgressLine.path,
    rust.FormPage.path,
    rust.FormSection.path,
  ],
} satisfies SectionMeta;

/** A frame of a fixed size, so a component that fills its parent has one. */
function Frame({ width, height, children }: { width: number; height?: number; children: ReactNode }) {
  return <div style={{ display: "flex", flexDirection: "column", width, height, maxWidth: "100%", minHeight: 0 }}>{children}</div>;
}

const protocol = (selected: string) => <Segmented options={["TCP", "UDP"]} selected={selected} />;

const tools = [
  { label: "Claude Code", note: "Anthropic" },
  { label: "Codex", note: "OpenAI" },
];

export default function FormsSection() {
  return (
    <Items>
      <Item
        title="TextField: empty with its placeholder, focused, typed with a hint, an error, with an action hovered, secure, disabled, with its suggestions; FieldLabel around an InputBox; InputBox alone"
        rust={[rust.TextField, rust.FieldChrome, rust.SuggestionInput]}
      >
        <Frame width={330}>
          <TextField label="Image" value="" placeholder="example/api:1.4" />
          <TextField label="Name" optional="optional" value="api-2" focused />
          <TextField label="Image" value="example/api:1.4" hint="Not on this computer yet, it is pulled first." />
          <TextField label="Image" value="" placeholder="example/api:1.4" error="Type an image, for example example/api:1.4." />
          <TextField label="Working directory" optional="optional" value="~/demo" action="Browse" actionHovered />
          <TextField label="Password" value="not-a-secret" secure />
          <TextField label="Image" value="example/api:1.4" disabled />
          <FieldLabel label="Host port" hint="Leave empty to pick a free one.">
            <InputBox value="" placeholder="8080" />
          </FieldLabel>
          <InputBox value="8080" focused />
          <div style={{ height: 150 }}>
            <TextField label="Folder" value="~/de" focused suggestions={["~/demo/", "~/desktop/"]} highlighted={0} />
          </div>
        </Frame>
      </Item>

      <Item
        title="Segmented: two and four options, one disabled, one hovered; with a label and a hint; TokenField: tokens, empty with its hint, typing"
        rust={[rust.Segmented, rust.TokenField]}
      >
        <Line>
          <Segmented options={["TCP", "UDP"]} selected="TCP" hovered="UDP" />
          <Segmented options={["No", "On failure", "Unless stopped", "Always"]} selected="No" disabled={["Always"]} />
        </Line>
        <Segmented label="Restart" hint="Stays stopped when it exits." options={["No", "On failure", "Unless stopped", "Always"]} selected="On failure" />
        <Frame width={330}>
          <TokenField label="Command" optional="optional" tokens={["api", "--listen", "0.0.0.0:8000"]} placeholder="Type and press Enter" />
          <TokenField label="Command" optional="optional" placeholder="Type and press Enter" hint="Leave empty to run the image's own command." />
          <TokenField label="Arguments" tokens={["--color"]} input="-v" focused />
        </Frame>
      </Item>

      <Item
        title="MappingField: ports with a control, a focused input, an invalid port with its error; no rows: only the add button, hovered"
        rust={[rust.MappingField]}
      >
        <Frame width={480}>
          <MappingField
            sourceHeading="Host port"
            targetHeading="Container port"
            separator=":"
            removeLabel="Remove this port"
            addLabel="Add port"
            rows={[
              { source: "8080", target: "80", control: protocol("TCP") },
              { source: "", target: "", sourcePlaceholder: "8080", targetPlaceholder: "80", focused: "source", control: protocol("UDP") },
              { source: "80800", target: "443", sourceInvalid: true, error: "A port is a number from 1 to 65535.", control: protocol("TCP") },
            ]}
          />
          <MappingField sourceHeading="Folder on this computer" targetHeading="Path in the container" removeLabel="Remove this folder" addLabel="Add folder" rows={[]} addHovered />
        </Frame>
      </Item>

      <Item
        title="NoteSelect: picked with its note and a label; open with the pointer on an option; short options; options with an icon"
        rust={[rust.NoteSelect]}
        surface="canvas"
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 260px)", alignItems: "start", gap: 16 }}>
          <NoteSelect label="Agent" options={tools} picked={0} hint="The agent this profile runs." />
          <div style={{ height: 120 }}>
            <NoteSelect options={tools} picked={0} open hoveredOption={1} />
          </div>
          {/* The list of a narrow select is as wide as its longest option, wider than the field. */}
          <div style={{ width: 112, height: 150 }}>
            <NoteSelect options={["7 days", "30 days", "All"].map((label) => ({ label }))} picked={1} open />
          </div>
          <div style={{ height: 140 }}>
            <NoteSelect
              label="Provider"
              options={[
                { label: "Anthropic", icon: "all-accounts", note: "Anthropic plugin" },
                { label: "OpenAI", icon: "all-accounts", note: "OpenAI plugin" },
              ]}
              picked={0}
              open
            />
          </div>
        </div>
      </Item>

      <Item
        title="ProgressLine: pulling an image; FormPage with its heading, a FormSection and the footer"
        rust={[rust.ProgressLine, rust.FormPage, rust.FormSection]}
        surface="canvas"
      >
        <Frame width={480}>
          <ProgressLine label="Pulling example/api:1.4" fraction={0.35} amount="25.3 MB of 72.4 MB" />
        </Frame>
        <Frame width={480} height={340}>
          <FormPage
            heading={{ title: "Create volume", subtitle: "A named volume the engine keeps." }}
            footer={
              <>
                <span style={{ flex: "1 1 auto" }} />
                <Button label="Cancel" kind="ghost" />
                <Button label="Create" kind="primary" />
              </>
            }
          >
            <FormSection title="Volume">
              <TextField label="Name" value="" placeholder="demo-data" />
            </FormSection>
          </FormPage>
        </Frame>
      </Item>
    </Items>
  );
}
