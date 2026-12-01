import assert from "node:assert/strict";
import test from "node:test";
import { anchorPosition, sharePanelHeight } from "../src/kit/layout.mjs";

// Window chrome math ported from Rust: geometry.rs `anchor_position` (where a
// context menu opens) and panel_height.rs `share_panel_height` (how the
// sections of a side panel share its height), with the numbers of their tests.

const AREA = { width: 1024, height: 768 };

test("a context menu opens right of and under the pointer, the margin away", () => {
  assert.deepEqual(anchorPosition({ x: 40, y: 40 }, AREA, 240, 100, 6), { x: 46, y: 46 });
});

test("a context menu near the bottom right corner flips left and up", () => {
  assert.deepEqual(anchorPosition({ x: 1000, y: 740 }, AREA, 240, 100, 6), { x: 1000 - 240 - 6, y: 740 - 100 - 6 });
});

test("a context menu stays the margin inside an area too small for it", () => {
  assert.deepEqual(anchorPosition({ x: 50, y: 50 }, { width: 100, height: 80 }, 240, 100, 6), { x: 6, y: 6 });
});

test("a closed section takes only its header", () => {
  assert.deepEqual(
    sharePanelHeight(400, [
      { header: 40, content: 600, open: false },
      { header: 40, content: 100, open: true },
    ]),
    [40, 140],
  );
});

test("open sections take their content while everything fits", () => {
  assert.deepEqual(
    sharePanelHeight(400, [
      { header: 40, content: 100, open: true },
      { header: 40, content: 60, open: true },
    ]),
    [140, 100],
  );
});

test("a small section keeps its content and leaves the rest to the large one", () => {
  assert.deepEqual(
    sharePanelHeight(400, [
      { header: 40, content: 600, open: true },
      { header: 40, content: 100, open: true },
    ]),
    [260, 140],
  );
});

test("large sections share the free height equally", () => {
  assert.deepEqual(
    sharePanelHeight(400, [
      { header: 40, content: 600, open: true },
      { header: 40, content: 900, open: true },
    ]),
    [200, 200],
  );
});
