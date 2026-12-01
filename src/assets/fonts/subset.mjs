// The characters the subset fonts of this folder keep (scripts/build-fonts.mjs
// writes them). A project that draws its own text in the Lite Terminal, such
// as the website's Recordings, can check it against `subsetText`.

/** Inclusive code point ranges every font keeps. */
const sharedRanges = [
  [0x0020, 0x007e], // Basic Latin
  [0x00a0, 0x00ff], // Latin-1 Supplement
  [0x0100, 0x017f], // Latin Extended-A
  [0x0400, 0x04ff], // Cyrillic
  [0x2000, 0x206f], // General Punctuation (… included)
  [0x2190, 0x21ff], // Arrows (→ ↑ ↓ included)
  [0x2500, 0x259f], // Box Drawing and Block Elements
  [0x25a0, 0x25ff], // Geometric Shapes (▸ ▾ ◌ ● included)
];

/** Single symbols the app draws outside the ranges above. */
const sharedSymbols = ["✓", "✕", "✳", "⋯"];

/** Nerd Font powerline glyphs, kept in the terminal font only. */
const powerlineRange = [0xe0a0, 0xe0d4];

/**
 * Symbols the Recordings print, kept in the terminal font only: the arrow
 * and the dirty mark of the robbyrussell zsh prompt, and the star of Claude
 * Code's welcome box (the website's Recordings; its own ✻ is not in the font).
 */
const terminalSymbols = ["➜", "✗", "✶"];

export const families = [
  {
    directory: "NotoSans",
    files: ["NotoSans-Regular", "NotoSans-Medium", "NotoSans-SemiBold"],
    ranges: sharedRanges,
    symbols: sharedSymbols,
  },
  {
    directory: "JetBrains",
    files: ["JetBrainsMonoNerdFontMono-Regular", "JetBrainsMonoNerdFontMono-Bold"],
    ranges: [...sharedRanges, powerlineRange],
    symbols: [...sharedSymbols, ...terminalSymbols],
  },
];

function textForRanges(ranges, symbols) {
  let text = symbols.join("");

  for (const [first, last] of ranges) {
    for (let codePoint = first; codePoint <= last; codePoint += 1) {
      text += String.fromCodePoint(codePoint);
    }
  }

  return text;
}

/** Every character a family keeps, e.g. `subsetText("JetBrains")` for the terminal font. */
export function subsetText(family) {
  const found = typeof family === "string" ? families.find((entry) => entry.directory === family) : family;
  if (!found) throw new Error(`Unknown font family: ${family}`);
  return textForRanges(found.ranges, found.symbols);
}
