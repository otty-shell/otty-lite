// One-time conversion of the OTTY fonts to subset WOFF2 for OTTY Lite.
//
// Reads Noto Sans and JetBrainsMono Nerd Font Mono from `assets/fonts` of the
// otty checkout named by OTTY_SOURCE_DIR, writes subset WOFF2 files and the
// OFL texts to `src/assets/fonts/`; the characters kept are in
// `src/assets/fonts/subset.mjs`. The output is committed; run this
// again (`npm run fonts`) only when the fonts in otty change.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";
import { families, subsetText } from "../src/assets/fonts/subset.mjs";
import { resolveOttySource } from "./otty-source.mjs";

const repositoryRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const outputRoot = join(repositoryRoot, "src", "assets", "fonts");

/**
 * Converts the five OTTY fonts to subset WOFF2 and copies their OFL texts.
 * Returns the written files with their sizes in bytes.
 */
export async function buildLiteFonts({ ottySource, outDir = outputRoot }) {
  const fontsRoot = join(ottySource, "assets", "fonts");

  if (!existsSync(fontsRoot)) {
    throw new Error(`OTTY fonts folder not found: ${fontsRoot}`);
  }

  const written = [];

  for (const family of families) {
    const sourceDirectory = join(fontsRoot, family.directory);
    const targetDirectory = join(outDir, family.directory);
    const text = subsetText(family);
    mkdirSync(targetDirectory, { recursive: true });

    for (const file of family.files) {
      const source = join(sourceDirectory, `${file}.ttf`);

      if (!existsSync(source)) {
        throw new Error(`OTTY font not found: ${source}`);
      }

      const target = join(targetDirectory, `${file}.woff2`);
      const subset = await subsetFont(readFileSync(source), text, { targetFormat: "woff2" });
      writeFileSync(target, subset);
      written.push({ path: target, bytes: subset.length });
    }

    const license = join(sourceDirectory, "OFL.txt");

    if (!existsSync(license)) {
      throw new Error(`OFL text not found: ${license}`);
    }

    const licenseTarget = join(targetDirectory, "OFL.txt");
    copyFileSync(license, licenseTarget);
    written.push({ path: licenseTarget, bytes: readFileSync(licenseTarget).length });
  }

  return written;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const written = await buildLiteFonts({
    ottySource: resolveOttySource(process.env.OTTY_SOURCE_DIR),
  });

  for (const { path, bytes } of written) {
    console.log(`${relative(repositoryRoot, path)}  ${(bytes / 1024).toFixed(1)} KiB`);
  }
}
