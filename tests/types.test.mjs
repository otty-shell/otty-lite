import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repositoryRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");
const config = JSON.parse(
  readFileSync(join(repositoryRoot, "tsconfig.types.json"), "utf8").replace(/^\s*\/\/.*$/gm, ""),
);

// A project that installs otty-lite reads no types from its .mjs modules
// (TypeScript skips JavaScript in node_modules), so each one has its .d.mts
// next to it, written by `npm run types`.
test("every plain ESM module has its declarations, and they are current", () => {
  const out = mkdtempSync(join(tmpdir(), "otty-lite-types-"));
  try {
    const run = spawnSync(process.execPath, [tsc, "-p", "tsconfig.types.json", "--declarationDir", out], {
      cwd: repositoryRoot,
      encoding: "utf8",
    });
    assert.equal(run.status, 0, `tsc failed\n${run.stdout}${run.stderr}`);

    for (const file of config.files) {
      const declaration = file.replace(/^src\//, "").replace(/\.mjs$/, ".d.mts");
      assert.equal(
        readFileSync(join(repositoryRoot, "src", declaration), "utf8"),
        readFileSync(join(out, declaration), "utf8"),
        `src/${declaration} is out of date: run \`npm run types\``,
      );
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
