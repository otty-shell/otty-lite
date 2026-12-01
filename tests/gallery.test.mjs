import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

// The gallery (gallery/, `npm run gallery`) must show every exported Lite
// component. The sources are read as text, so no build is needed: the index
// files for what they export, the sections for the names in
// `meta.components` (see gallery/README.md).

const repositoryRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const sectionsDirectory = join(repositoryRoot, "gallery", "sections");
const indexFiles = [join(repositoryRoot, "src", "kit", "index.ts"), join(repositoryRoot, "src", "terminal", "index.ts")];

/*
 * Value exports of the index files that are not components, so the gallery
 * does not show them. Add a name here only when it is not drawn as JSX.
 */
const nonComponents = new Set([
  // src/kit/DataTable.tsx: builders of table cells, named as the Rust `TableCell` constructors.
  "cell",
  // src/terminal/layout.ts: where blocks and rows go in a pane.
  "layoutPane",
  "commandBlockText",
  "promptLines",
  "blockState",
  "isFoldable",
  // src/terminal/recording.ts: state and duration words of a Recording.
  "stateOf",
  "durationText",
  "finishedDurationText",
  "runningDurationText",
  // src/terminal/sgr.mjs: the SGR parser and its helpers.
  "parseSgr",
  "wrapLine",
  "runCss",
  "ansi256Color",
  "plainLines",
  // src/terminal/metrics.ts, exported as a namespace: sizes in pixels.
  "metrics",
]);

/** Names exported as values (not `type`) by the `export ... from` statements of an index file. */
function valueExports(source) {
  const names = [];
  for (const [, list] of source.matchAll(/export\s*\{([^}]*)\}\s*from\s*["'][^"']+["']/g)) {
    for (const raw of list.split(",")) {
      const entry = raw.replace(/\/\/.*$/gm, "").trim();
      if (entry === "" || entry.startsWith("type ")) continue;
      names.push(entry.split(/\s+as\s+/).pop().trim());
    }
  }
  for (const [, name] of source.matchAll(/export\s*\*\s*as\s+(\w+)\s+from/g)) names.push(name);
  return names;
}

function exportedNames() {
  return indexFiles.flatMap((file) => valueExports(readFileSync(file, "utf8")));
}

/** `meta` of each section file, read from its source: the literal `components` array and the `order`. */
function sectionMetas() {
  return readdirSync(sectionsDirectory)
    .filter((name) => name.endsWith(".tsx"))
    .sort()
    .map((name) => {
      const source = readFileSync(join(sectionsDirectory, name), "utf8");
      const meta = source.match(/export const meta\s*(?::[^=]+)?=\s*\{([\s\S]*?)\n\}/)?.[1];
      assert.ok(meta, `${name} exports \`meta\` as an object literal`);
      assert.match(source, /export default function\s+\w*\s*\(/, `${name} exports a default function`);
      const order = meta.match(/\border:\s*(\d+)/)?.[1];
      const list = meta.match(/\bcomponents:\s*\[([^\]]*)\]/)?.[1];
      assert.ok(order, `${name}: meta.order is a number literal`);
      assert.ok(list !== undefined, `${name}: meta.components is a literal array`);
      const components = [...list.matchAll(/["']([^"']+)["']/g)].map((match) => match[1]);
      return { name, order: Number(order), components };
    });
}

test("the gallery has sections with a meta and a default export", () => {
  const sections = sectionMetas();
  assert.ok(sections.length > 0, "gallery/sections has section files");
  for (const section of sections) {
    assert.ok(section.components.length > 0, `${section.name} names the components it shows`);
  }
});

test("every exported Lite component appears in a gallery section", () => {
  const exported = exportedNames();
  const shown = new Set(sectionMetas().flatMap((section) => section.components));
  const missing = exported.filter((name) => !nonComponents.has(name) && !shown.has(name));

  assert.deepEqual(
    missing,
    [],
    "add these to a section in gallery/sections (meta.components), " +
      "or to the commented list of non-components in this test if they are not components",
  );
});

test("sections name only exported components, and the non-components list is up to date", () => {
  const exported = new Set(exportedNames());
  for (const section of sectionMetas()) {
    for (const name of section.components) {
      assert.ok(exported.has(name), `${section.name} names ${name}, which no Lite index file exports`);
      assert.ok(!nonComponents.has(name), `${section.name} names ${name}, listed as a non-component`);
    }
  }
  for (const name of nonComponents) {
    assert.ok(exported.has(name), `${name} is listed as a non-component but is no longer exported`);
  }
});
