import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import ts from "typescript";
import { writeTestFile } from "./helpers/filesystem.mjs";
import {
  excludedIcons,
  normalizeIconSvg,
  prepareLiteIcons,
  readLiteIcons,
  readSiteIcons,
  siteIconDirectory,
} from "../scripts/kit-icons.mjs";

const repositoryRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const fixtureSource = join(repositoryRoot, "tests", "fixtures", "otty-source");
// The icons of the fixture checkout: the ones the Lite Kit draws, plus
// notice-error and odd-markup for the normalizer.
const fixtureIconNames = [
  "add-tab",
  "bell",
  "broom",
  "chart",
  "copy",
  "external-link",
  "file",
  "filter",
  "focus-mode",
  "fullscreen",
  "mode-agents",
  "mode-containers",
  "mode-terminal",
  "notice-error",
  "odd-markup",
  "panel-left",
  "panel-right",
  "pause",
  "play",
  "plus",
  "pull",
  "refresh",
  "restart",
  "resume",
  "search",
  "settings",
  "shell",
  "sidebar-settings",
  "start",
  "stop",
  "terminal",
  "trash",
  "tray",
  "window_close",
];
// The site-only icons of src/assets/icons, written after the otty ones:
// the agent logos (otty keeps them in its plugins since 4c1499dd; the site
// needs them only for the demos and prototypes) and the planned mode icons.
const agentLogoNames = ["agent-claude-code", "agent-codex"];
const plannedModeIconNames = ["mode-git", "mode-kubernetes"];
const siteIconNames = [...agentLogoNames, ...plannedModeIconNames];
const fontsCss = join(repositoryRoot, "src", "kit", "fonts.css");
const fontsRoot = join(repositoryRoot, "src", "assets", "fonts");

function temporaryDirectory() {
  return mkdtempSync(join(tmpdir(), "otty-website-lite-assets-"));
}

function sourceWithIcons(files) {
  const root = temporaryDirectory();

  for (const [name, contents] of Object.entries(files)) {
    writeTestFile(join(root, "assets", "svg", name), contents);
  }

  return root;
}

async function importGeneratedModule(path) {
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });

  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

test("a stroked icon keeps its viewBox and draws its ink in currentColor", () => {
  const icon = normalizeIconSvg(
    readFileSync(join(fixtureSource, "assets", "svg", "bell.svg"), "utf8"),
    "bell.svg",
  );

  assert.equal(icon.viewBox, "0 0 24 24");
  assert.equal(
    icon.body,
    '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></g>',
  );
});

test("a filled icon loses its XML prolog, comment and fixed size", () => {
  const source = readFileSync(join(fixtureSource, "assets", "svg", "window_close.svg"), "utf8");
  const icon = normalizeIconSvg(source, "window_close.svg");

  assert.match(source, /<\?xml|<!--|width="800px"/);
  assert.equal(icon.viewBox, "0 0 24 24");
  assert.match(icon.body, /^<g fill="currentColor"><path fill-rule="evenodd" d="M5\.72 5\.72a/);
  assert.doesNotMatch(icon.body, /#000|<\?xml|<!--|width=|height=|xmlns/);
});

test("an icon whose root sets no fill gets a currentColor fill, and nested black ink is tinted", () => {
  const icon = normalizeIconSvg(
    readFileSync(join(fixtureSource, "assets", "svg", "settings.svg"), "utf8"),
    "settings.svg",
  );

  assert.equal(icon.viewBox, "0 0 30 30");
  assert.ok(icon.body.startsWith('<g fill="currentColor"><g stroke="none"'));
  assert.match(icon.body, /transform="translate\(-101\.000000, -360\.000000\)" fill="currentColor"/);
  assert.doesNotMatch(icon.body, /sketch|<title|<desc|<defs|id=|#000|\n/);
});

test("editor markup is stripped and black ink in styles and odd spellings becomes currentColor", () => {
  const icon = normalizeIconSvg(
    readFileSync(join(fixtureSource, "assets", "svg", "odd-markup.svg"), "utf8"),
    "odd-markup.svg",
  );

  assert.equal(icon.viewBox, "0 0 24 24");
  assert.equal(
    icon.body,
    '<g fill="currentColor"><g>' +
      '<path fill="currentColor" stroke="currentColor" stroke-width="2" d="M4 4 L20 20"/>' +
      '<rect x="2" y="2" width="4" height="4" fill="none" stroke="currentColor"/>' +
      '<circle cx="12" cy="12" r="2" fill="currentColor"/>' +
      "</g></g>",
  );
});

test("an icon with a color other than black ink is refused", () => {
  assert.throws(
    () =>
      normalizeIconSvg(
        '<svg viewBox="0 0 24 24"><path fill="#ff0000" d="M0 0h1v1z"/></svg>',
        "red.svg",
      ),
    /red\.svg: color "#ff0000" is not black ink/,
  );
});

test("an icon that references other elements or has no viewBox is refused", () => {
  assert.throws(
    () =>
      normalizeIconSvg(
        '<svg viewBox="0 0 24 24"><path fill="url(#paint)" d="M0 0h1v1z"/></svg>',
        "gradient.svg",
      ),
    /gradient\.svg: a url\(#\.\.\.\) reference is not supported/,
  );
  assert.throws(
    () => normalizeIconSvg('<svg width="24" height="24"><path d="M0 0h1v1z"/></svg>', "plain.svg"),
    /plain\.svg: the <svg> root has no valid viewBox/,
  );
});

test("every SVG in assets/svg becomes an icon named by its file stem", () => {
  const icons = readLiteIcons(fixtureSource);

  assert.deepEqual(
    icons.map(({ name }) => name),
    fixtureIconNames,
  );
  assert.deepEqual([...excludedIcons], []);
});

test("the site-only agent logos draw in currentColor, as the app tints them", () => {
  // The owner decided on 2026-11-18 to show the agent logos as the app does
  // (`svg::Style { color }`), so they have no color of their own.
  const icons = readSiteIcons();

  for (const name of agentLogoNames) {
    const logo = icons.find((icon) => icon.name === name);
    assert.ok(logo, name);
    assert.equal(logo.viewBox, "0 0 24 24", name);
    assert.match(logo.body, /currentColor/, name);
    assert.doesNotMatch(logo.body, /#000|<title|<!--/, `${name}: no own color, title or comment`);
  }
});

test("a missing icon folder fails with the folder in the message", () => {
  const root = temporaryDirectory();

  try {
    assert.throws(
      () => prepareLiteIcons({ ottySource: root, generatedDirectory: join(root, "out") }),
      (error) => error.message.includes(`OTTY icon folder not found: ${join(root, "assets", "svg")}`),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an icon folder with no SVG fails as empty", () => {
  const root = sourceWithIcons({
    "notes.txt": "not an icon",
  });

  try {
    assert.throws(
      () => prepareLiteIcons({ ottySource: root, generatedDirectory: join(root, "out") }),
      /OTTY icon folder has no usable SVG icons/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("prepareLiteIcons writes icons.ts with a typed icon map", async () => {
  const outDir = temporaryDirectory();

  try {
    const result = prepareLiteIcons({ ottySource: fixtureSource, generatedDirectory: outDir });
    const outFile = join(outDir, "icons.ts");
    const source = readFileSync(outFile, "utf8");

    assert.equal(result.outFile, outFile);
    assert.deepEqual(result.names, [...fixtureIconNames, ...siteIconNames]);
    assert.match(source, /^export const icons = \{$/m);
    assert.match(source, /^\} as const satisfies Record<string, IconShape>;$/m);
    assert.match(source, /^export type IconName = keyof typeof icons;$/m);
    assert.doesNotMatch(source, /otty-source/);

    const generated = await importGeneratedModule(outFile);
    assert.deepEqual(generated.iconNames, result.names);
    assert.deepEqual(Object.keys(generated.icons["window_close"]), ["viewBox", "body"]);
    assert.equal(generated.icons["settings"].viewBox, "0 0 30 30");
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});

test("the site-only mode icons are drawn like otty's mode icons", () => {
  const groupOf = (body) => /^<g[^>]*>/.exec(body)[0];
  const terminal = normalizeIconSvg(
    readFileSync(join(fixtureSource, "assets", "svg", "mode-terminal.svg"), "utf8"),
    "mode-terminal.svg",
  );
  const icons = readSiteIcons();

  assert.equal(siteIconDirectory, join(repositoryRoot, "src", "assets", "icons"));
  assert.deepEqual(icons.map(({ name }) => name), siteIconNames);

  for (const icon of icons.filter(({ name }) => plannedModeIconNames.includes(name))) {
    // 24 px grid, the same stroke, caps and joins as mode-terminal, no fills.
    assert.equal(icon.viewBox, "0 0 24 24", icon.name);
    assert.equal(groupOf(icon.body), groupOf(terminal.body), icon.name);
    assert.equal(
      groupOf(icon.body),
      '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">',
    );
    assert.doesNotMatch(icon.body.slice(groupOf(icon.body).length), /fill=|stroke/, `${icon.name} sets no color of its own`);
  }
});

test("site-only icons: none without the folder, and one named like an otty icon fails", () => {
  const root = temporaryDirectory();

  try {
    assert.deepEqual(readSiteIcons(join(root, "missing")), []);

    writeTestFile(join(root, "icons", "mode-terminal.svg"), '<svg viewBox="0 0 24 24"><path d="M0 0h1v1z"/></svg>');
    assert.throws(
      () => readSiteIcons(join(root, "icons"), ["bell", "mode-terminal"]),
      /mode-terminal\.svg: otty already has an icon named "mode-terminal"/,
    );
    assert.throws(
      () =>
        prepareLiteIcons({
          ottySource: fixtureSource,
          generatedDirectory: join(root, "out"),
          siteIcons: join(root, "icons"),
        }),
      /otty already has an icon named "mode-terminal"/,
    );
    assert.equal(existsSync(join(root, "out", "icons.ts")), false, "nothing is written");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

const expectedFonts = [
  ["NotoSans/NotoSans-Regular.woff2", "Noto Sans", "400"],
  ["NotoSans/NotoSans-Medium.woff2", "Noto Sans", "500"],
  ["NotoSans/NotoSans-SemiBold.woff2", "Noto Sans", "600"],
  ["JetBrains/JetBrainsMonoNerdFontMono-Regular.woff2", "JetBrainsMono Nerd Font Mono", "400"],
  ["JetBrains/JetBrainsMonoNerdFontMono-Bold.woff2", "JetBrainsMono Nerd Font Mono", "700"],
];

test("the five subset WOFF2 fonts and both OFL texts are committed", () => {
  for (const [file] of expectedFonts) {
    const path = join(fontsRoot, file);
    assert.ok(existsSync(path), `${file} is missing`);
    assert.equal(readFileSync(path).subarray(0, 4).toString("latin1"), "wOF2", `${file} is not WOFF2`);
  }

  for (const family of ["NotoSans", "JetBrains"]) {
    const license = readFileSync(join(fontsRoot, family, "OFL.txt"), "utf8");
    assert.match(license, /SIL Open Font License, Version 1\.1/);
  }
});

test("fonts.css declares each family and weight from the site's own files", () => {
  const css = readFileSync(fontsCss, "utf8");
  const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, body]) => ({
    family: /font-family:\s*"([^"]+)"/.exec(body)?.[1],
    weight: /font-weight:\s*(\d+)/.exec(body)?.[1],
    display: /font-display:\s*(\w+)/.exec(body)?.[1],
    urls: [...body.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map(([, url]) => url),
  }));

  assert.equal(faces.length, expectedFonts.length);
  assert.doesNotMatch(css, /fonts\.googleapis|fonts\.gstatic|https?:/);

  for (const face of faces) {
    assert.equal(face.display, "swap");
    assert.equal(face.urls.length, 1);
    assert.ok(existsSync(resolve(dirname(fontsCss), face.urls[0])), `${face.urls[0]} does not exist`);
  }

  assert.deepEqual(
    faces.map(({ family, weight, urls }) => [
      resolve(dirname(fontsCss), urls[0]).slice(fontsRoot.length + 1),
      family,
      weight,
    ]),
    expectedFonts,
  );
});
