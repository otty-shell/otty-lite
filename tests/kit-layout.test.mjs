import assert from "node:assert/strict";
import test from "node:test";
import {
  breakPieces,
  matchPieces,
  paletteMatches,
  subsequenceRanges,
  tableColumnWidths,
  tableHeightForRows,
  tableMinimumWidth,
  toolbarButtonsWidth,
  toolbarFit,
} from "../src/kit/layout.mjs";

// The containers columns of resource_rows.rs: share and minimum width.
const containerColumns = [
  { share: 3, minWidth: 110 },
  { share: 2, minWidth: 104 },
  { share: 3, minWidth: 96 },
  { share: 2, minWidth: 80 },
  { share: 2, minWidth: 130 },
  { share: 1, minWidth: 52 },
];

test("toolbar buttons are 28 px wide and 6 px apart", () => {
  assert.equal(toolbarButtonsWidth(0), 0);
  assert.equal(toolbarButtonsWidth(1), 28);
  assert.equal(toolbarButtonsWidth(3), 3 * 28 + 2 * 6);
});

test("a wide toolbar shows every button and the field at its largest width", () => {
  assert.deepEqual(toolbarFit(800, { min: 140, max: 320 }, 3), { fieldWidth: 320, shown: 3 });
});

test("a toolbar shrinks the field before it moves buttons into the menu", () => {
  const width = 140 + 12 + toolbarButtonsWidth(3) + 40;
  assert.deepEqual(toolbarFit(width, { min: 140, max: 320 }, 3), { fieldWidth: 180, shown: 3 });
});

test("a narrow toolbar moves the last buttons into the menu", () => {
  // Room for the smallest field, one button and the "⋯" button.
  const width = 140 + 12 + toolbarButtonsWidth(2) + 5;
  assert.deepEqual(toolbarFit(width, { min: 140, max: 320 }, 3), { fieldWidth: 145, shown: 1 });
});

test("table columns share the width by their shares when the minimums fit", () => {
  const widths = tableColumnWidths(
    [
      { share: 3, minWidth: 0 },
      { share: 1, minWidth: 0 },
    ],
    400,
  );
  assert.deepEqual(widths, [300, 100]);
});

test("a column below its minimum keeps it and the others share the rest", () => {
  const widths = tableColumnWidths(containerColumns, 640);
  assert.equal(Math.round(widths.reduce((sum, width) => sum + width, 0)), 640);
  widths.forEach((width, index) => assert.ok(width >= containerColumns[index].minWidth - 1e-9));
  assert.equal(widths[4], 130);
  assert.equal(widths[5], 52);
});

test("when the minimums do not fit every column is its minimum", () => {
  assert.equal(tableMinimumWidth(containerColumns), 572);
  assert.deepEqual(tableColumnWidths(containerColumns, 300), [110, 104, 96, 80, 130, 52]);
  assert.deepEqual(tableColumnWidths([{ share: 1, minWidth: 100 }, { share: 1 }], 50), [100, 0]);
});

test("wrapped values may break after a space, slash, dash, colon or dot", () => {
  assert.deepEqual(breakPieces("0.0.0.0:8080->80/tcp"), ["0.", "0.", "0.", "0:", "8080-", ">80/", "tcp"]);
  assert.deepEqual(breakPieces("bridge, kind"), ["bridge, ", "kind"]);
  assert.deepEqual(breakPieces("abc"), ["abc"]);
});

test("match pieces mark the matched characters", () => {
  assert.deepEqual(matchPieces("Status", [[0, 3]]), [
    { text: "Sta", isMatch: true },
    { text: "tus", isMatch: false },
  ]);
  assert.deepEqual(matchPieces("web-1", []), [{ text: "web-1", isMatch: false }]);
});

test("subsequence ranges prefer a contiguous match and ignore case", () => {
  assert.deepEqual(subsequenceRanges("Status", "sta"), [[0, 3]]);
  assert.deepEqual(subsequenceRanges("kind-registry", "reg"), [[5, 8]]);
  assert.deepEqual(subsequenceRanges("Compose", "cps"), [[0, 1], [3, 4], [5, 6]]);
  assert.equal(subsequenceRanges("Name", "xyz"), null);
  assert.deepEqual(subsequenceRanges("Name", ""), []);
});

test("a table is its header, its rows and a 1 px rule under each", () => {
  assert.equal(tableHeightForRows(0), 33);
  assert.equal(tableHeightForRows(4), 33 + 4 * 35);
});

// The items of the palette in the Rust gallery (examples/gallery.rs).
const paletteItems = [
  { group: "Launches", title: "laptop", detail: "ubuntu@192.168.1.20" },
  { group: "Sessions", title: "zsh  ~/projects/otty" },
  { group: "Sessions", title: "htop on laptop" },
  { group: "Actions", title: "Settings: Language" },
  { group: "Actions", title: "New launch…" },
];

test("an empty palette query lists every entry group by group", () => {
  const items = [
    { group: "Sessions", title: "zsh" },
    { group: "Actions", title: "New launch" },
    { group: "Sessions", title: "htop" },
  ];
  assert.deepEqual(
    paletteMatches(items, "   ").map((found) => found.index),
    [0, 2, 1],
  );
});

test("a palette query matches titles and details, ignoring case", () => {
  assert.deepEqual(paletteMatches(paletteItems, "LA"), [
    { index: 0, ranges: [[0, 2]] },
    { index: 2, ranges: [[8, 10]] },
    { index: 3, ranges: [[10, 12]] },
    { index: 4, ranges: [[4, 6]] },
  ]);
  assert.deepEqual(paletteMatches(paletteItems, "ubuntu"), [{ index: 0, ranges: [] }]);
  assert.deepEqual(paletteMatches(paletteItems, "xyz"), []);
});
