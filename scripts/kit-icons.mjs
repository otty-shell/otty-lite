// Syncs the OTTY icons for the Lite Kit.
//
// Reads every SVG in `assets/svg` of the otty checkout, then the site-only
// icons of `src/assets/icons` (icons of planned modes that otty does not
// have yet, drawn in its style, which move to otty when the modes ship; and
// copies of the agent logos of otty's plugins, for the demos and prototypes),
// normalizes each so it can be tinted with `currentColor`, and writes
// `src/generated/icons.ts`.
// The build calls `prepareLiteIcons` from scripts/generate.mjs; running
// this file directly reads OTTY_SOURCE_DIR, for manual checks.
//
// Icon names are the file stems exactly as in otty (`mode-terminal`,
// `window_close`), so a name in a Scene can be looked up in `assets/svg`.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveOttySource } from "./otty-source.mjs";

const repositoryRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const defaultOutDir = join(repositoryRoot, "src", "generated");
/** The site-only icons: repo-local, read after the otty icons. */
export const siteIconDirectory = join(repositoryRoot, "src", "assets", "icons");

/**
 * Icons left out of the Lite Kit: none. The agent logos
 * (`agent-claude-code`, `agent-codex`) were left out until the owner decided
 * on 2026-11-18 to show them as the app does (otty-lite spec, Decision 3).
 */
export const excludedIcons = new Set();

const iconName = /^[a-z0-9][a-z0-9_-]*$/;

/** Elements that carry no drawing and are dropped with their content. */
const metadataElements = ["title", "desc", "metadata", "sodipodi:namedview"];

/** Markup that would need ids, styles or other files to draw; refused. */
const unsupportedMarkup = [
  [/<style\b/i, "a <style> element"],
  [/<script\b/i, "a <script> element"],
  [/<image\b/i, "an <image> element"],
  [/<foreignObject\b/i, "a <foreignObject> element"],
  [/<use\b/i, "a <use> element"],
  [/url\(\s*#/i, "a url(#...) reference"],
  [/\bhref\s*=/i, "an href attribute"],
];

/** Attributes whose value is a color. */
const colorAttributes = new Set(["fill", "stroke", "color", "stop-color", "flood-color"]);

/** Root attributes that describe the viewport, not the drawing. */
const viewportAttributes = new Set([
  "width",
  "height",
  "x",
  "y",
  "viewbox",
  "version",
  "preserveaspectratio",
  "id",
  "class",
  "xmlns",
]);

const keptColors = new Map([
  ["none", "none"],
  ["transparent", "transparent"],
  ["currentcolor", "currentColor"],
  ["inherit", "inherit"],
]);

const blackInk = new Set(["#000", "#000f", "#000000", "#000000ff", "black", "rgb(0,0,0)"]);

const attributePattern = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const startTagPattern = /^<([A-Za-z][\w:.-]*)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/;

function parseAttributes(source) {
  const attributes = [];

  for (const match of source.matchAll(attributePattern)) {
    attributes.push([match[1], match[2] ?? match[3]]);
  }

  return attributes;
}

function inkColor(value, file) {
  const normalized = value.trim().toLowerCase().replace(/\s+/g, "");

  if (keptColors.has(normalized)) {
    return keptColors.get(normalized);
  }

  if (blackInk.has(normalized)) {
    return "currentColor";
  }

  throw new Error(`${file}: color "${value}" is not black ink; icons must be single-color black.`);
}

/** Cleans one element's attributes: drops ids and editor data, tints black ink. */
function cleanAttributes(attributes, file) {
  const cleaned = [];

  for (const [name, rawValue] of attributes) {
    const lowerName = name.toLowerCase();

    if (lowerName === "id" || lowerName === "class" || lowerName.startsWith("data-") || name.includes(":")) {
      continue;
    }

    if (lowerName === "style") {
      for (const declaration of rawValue.split(";")) {
        const separator = declaration.indexOf(":");

        if (separator > 0) {
          cleaned.push([declaration.slice(0, separator).trim(), declaration.slice(separator + 1)]);
        }
      }
      continue;
    }

    cleaned.push([name, rawValue]);
  }

  return cleaned.map(([name, rawValue]) => {
    const value = rawValue.replace(/\s+/g, " ").trim().replaceAll('"', "&quot;");
    return [name, colorAttributes.has(name.toLowerCase()) ? inkColor(value, file) : value];
  });
}

function formatAttributes(attributes) {
  return attributes.map(([name, value]) => ` ${name}="${value}"`).join("");
}

/** Rewrites every start tag of the drawing; end tags pass through, whitespace between tags goes. */
function rewriteMarkup(markup, file) {
  let output = "";
  let rest = markup;

  while (rest.length > 0) {
    const tagStart = rest.indexOf("<");
    const text = (tagStart === -1 ? rest : rest.slice(0, tagStart)).trim();

    if (text) {
      throw new Error(`${file}: unexpected text "${text.slice(0, 40)}" in the drawing.`);
    }

    if (tagStart === -1) {
      break;
    }

    rest = rest.slice(tagStart);
    const endTag = /^<\/([A-Za-z][\w:.-]*)\s*>/.exec(rest);

    if (endTag) {
      output += `</${endTag[1]}>`;
      rest = rest.slice(endTag[0].length);
      continue;
    }

    const startTag = startTagPattern.exec(rest);

    if (!startTag) {
      throw new Error(`${file}: cannot read the tag "${rest.slice(0, 40)}".`);
    }

    const attributes = cleanAttributes(parseAttributes(startTag[2]), file);
    output += `<${startTag[1]}${formatAttributes(attributes)}${startTag[3] ? "/" : ""}>`;
    rest = rest.slice(startTag[0].length);
  }

  // Groups left without attributes or children by the clean-up add nothing.
  let previous;
  do {
    previous = output;
    output = output.replace(/<g><\/g>|<g\/>/g, "").replace(/<defs><\/defs>|<defs\/>/g, "");
  } while (output !== previous);

  return output;
}

/**
 * Normalizes one OTTY icon for `currentColor` tinting.
 *
 * - drops the XML prolog, doctype, comments, <title>/<desc>/<metadata>,
 *   ids, classes, data-* and namespaced (editor) attributes;
 * - keeps the root viewBox and drops width/height;
 * - moves the root's drawing attributes (fill, stroke, stroke-width, ...) to
 *   a wrapping <g>, adding fill="currentColor" when the root sets no fill;
 * - replaces black ink in fill/stroke (attributes and inline styles) with
 *   currentColor and refuses any other color.
 *
 * Returns `{ viewBox, body }`, where body is markup for the inside of an <svg>.
 */
export function normalizeIconSvg(source, file = "icon.svg") {
  let text = source
    .replace(/^﻿/, "")
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!DOCTYPE[^>]*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  for (const element of metadataElements) {
    const escaped = element.replace(":", "\\:");
    text = text
      .replace(new RegExp(`<${escaped}\\b[^>]*/>`, "gi"), "")
      .replace(new RegExp(`<${escaped}\\b[^>]*>[\\s\\S]*?</${escaped}\\s*>`, "gi"), "");
  }

  for (const [pattern, description] of unsupportedMarkup) {
    if (pattern.test(text)) {
      throw new Error(`${file}: ${description} is not supported in Lite Kit icons.`);
    }
  }

  const root = /^\s*<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/i.exec(text);

  if (!root) {
    throw new Error(`${file}: expected a single <svg> root element.`);
  }

  const rootAttributes = parseAttributes(root[1]);
  const viewBox = rootAttributes.find(([name]) => name.toLowerCase() === "viewbox")?.[1];

  if (!viewBox || viewBox.trim().split(/[\s,]+/).length !== 4) {
    throw new Error(`${file}: the <svg> root has no valid viewBox.`);
  }

  const drawingAttributes = cleanAttributes(
    rootAttributes.filter(([name]) => !viewportAttributes.has(name.toLowerCase())),
    file,
  );

  if (!drawingAttributes.some(([name]) => name.toLowerCase() === "fill")) {
    drawingAttributes.unshift(["fill", "currentColor"]);
  }

  const inner = rewriteMarkup(root[2], file);

  if (!inner) {
    throw new Error(`${file}: the icon draws nothing.`);
  }

  return {
    viewBox: viewBox.trim().split(/[\s,]+/).join(" "),
    body: `<g${formatAttributes(drawingAttributes)}>${inner}</g>`,
  };
}

/** Reads and normalizes the SVG icons of `directory`, sorted by name, leaving out `excludedIcons`. */
function readIconFolder(directory) {
  const icons = [];

  for (const entry of readdirSync(directory).sort()) {
    if (extname(entry).toLowerCase() !== ".svg") {
      continue;
    }

    const name = entry.slice(0, -extname(entry).length);

    if (excludedIcons.has(name)) {
      continue;
    }

    if (!iconName.test(name)) {
      throw new Error(`${entry}: icon file names must match ${iconName}.`);
    }

    const source = readFileSync(join(directory, entry), "utf8");
    icons.push({ name, ...normalizeIconSvg(source, entry) });
  }

  return icons;
}

/** Reads, filters and normalizes the icons of `<ottySource>/assets/svg`, sorted by name. */
export function readLiteIcons(ottySource) {
  const svgDirectory = join(ottySource, "assets", "svg");

  if (!existsSync(svgDirectory) || !statSync(svgDirectory).isDirectory()) {
    throw new Error(`OTTY icon folder not found: ${svgDirectory}`);
  }

  const icons = readIconFolder(svgDirectory);

  if (icons.length === 0) {
    throw new Error(`OTTY icon folder has no usable SVG icons: ${svgDirectory}`);
  }

  return icons;
}

/**
 * Reads the site-only icons of `directory` (none when it does not exist),
 * sorted by name, and refuses one named like an icon in `ottyNames`: once
 * otty has the icon, the site's copy must go.
 *
 * @param {string} directory
 * @param {Iterable<string>} [ottyNames]
 */
export function readSiteIcons(directory = siteIconDirectory, ottyNames = []) {
  if (!existsSync(directory) || !statSync(directory).isDirectory()) {
    return [];
  }

  const taken = new Set(ottyNames);
  const icons = readIconFolder(directory);

  for (const { name } of icons) {
    if (taken.has(name)) {
      throw new Error(
        `${join(directory, `${name}.svg`)}: otty already has an icon named "${name}"; remove the site-only copy.`,
      );
    }
  }

  return icons;
}

/** Renders the TypeScript module with the icon map. */
export function renderIconsModule(icons) {
  const entries = icons
    .map(
      ({ name, viewBox, body }) =>
        `  ${JSON.stringify(name)}: {\n    viewBox: ${JSON.stringify(viewBox)},\n    body: ${JSON.stringify(body)},\n  },`,
    )
    .join("\n");

  return `// Generated by scripts/kit-icons.mjs from assets/svg of the otty checkout
// and the site-only icons of src/assets/icons.
// Do not edit; change the SVG and run the prepare step again.

export interface IconShape {
  /** viewBox of the source SVG. */
  readonly viewBox: string;
  /** Markup for the inside of an <svg>, tinted with currentColor. */
  readonly body: string;
}

export const icons = {
${entries}
} as const satisfies Record<string, IconShape>;

export type IconName = keyof typeof icons;

export const iconNames = Object.keys(icons) as IconName[];
`;
}

/**
 * Writes `<generatedDirectory>/icons.ts` from `<ottySource>/assets/svg` and
 * then the site-only icons of `siteIcons` (`src/assets/icons` by
 * default). Takes the same context as the other generate steps; the file
 * is rewritten only when its content changes.
 *
 * @param {{ ottySource: string, generatedDirectory?: string, siteIcons?: string, log?: Pick<Console, "log"> }} context
 * @returns {{ outFile: string, names: string[] }}
 */
export function prepareLiteIcons({ ottySource, generatedDirectory = defaultOutDir, siteIcons = siteIconDirectory, log }) {
  if (!ottySource) {
    throw new Error("prepareLiteIcons needs ottySource, the root of the otty checkout.");
  }

  const ottyIcons = readLiteIcons(ottySource);
  const icons = [...ottyIcons, ...readSiteIcons(siteIcons, ottyIcons.map(({ name }) => name))];
  const outFile = join(generatedDirectory, "icons.ts");
  const contents = renderIconsModule(icons);

  mkdirSync(generatedDirectory, { recursive: true });

  if (!existsSync(outFile) || readFileSync(outFile, "utf8") !== contents) {
    writeFileSync(outFile, contents);
  }

  log?.log(`Lite icons: ${icons.length} icons in ${outFile}`);

  return { outFile, names: icons.map(({ name }) => name) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { names } = prepareLiteIcons({
    ottySource: resolveOttySource(process.env.OTTY_SOURCE_DIR),
    log: console,
  });
  console.log(names.join(", "));
}
