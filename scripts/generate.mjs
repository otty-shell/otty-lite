// Generate OTTY Lite's files from the otty checkout at OTTY_SOURCE_DIR. Each
// step reads the checkout and writes its own files into src/generated/ (or
// OTTY_LITE_GENERATED_DIR, which the tests point at a temporary folder). The
// output is committed: run `npm run generate` when otty's kit changes.
//
// To add a step: import it and call it with `context` below.

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { prepareLiteIcons } from "./kit-icons.mjs";
import { prepareKitTokens } from "./kit-tokens.mjs";
import { resolveOttySource } from "./otty-source.mjs";

const repositoryRoot = dirname(dirname(fileURLToPath(import.meta.url)));

const context = {
  ottySource: resolveOttySource(process.env.OTTY_SOURCE_DIR),
  generatedDirectory: process.env.OTTY_LITE_GENERATED_DIR || join(repositoryRoot, "src", "generated"),
  log: console,
};

prepareKitTokens(context);
prepareLiteIcons(context);
