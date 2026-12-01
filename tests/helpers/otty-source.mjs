import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Trimmed otty checkout with every file generate reads (OTTY_SOURCE_DIR in
 * tests). `assets/svg` holds copies of the icons the Lite Kit and its previews
 * draw, so the fixture builds of the tests render every page; an icon newly
 * used by the kit has to be copied here too.
 */
export const ottySourceFixture = join(
  dirname(dirname(fileURLToPath(import.meta.url))),
  "fixtures",
  "otty-source",
);
