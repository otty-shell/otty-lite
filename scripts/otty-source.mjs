import { existsSync, readFileSync, statSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";

/**
 * Resolve the OTTY checkout that OTTY Lite is prepared from.
 *
 * @param {string | undefined} input value of OTTY_SOURCE_DIR
 * @returns {string} absolute path to the root of the checkout
 */
export function resolveOttySource(input) {
  const value = input?.trim();

  if (!value) {
    throw new Error(
      "OTTY_SOURCE_DIR is required to prepare OTTY Lite. Set it to the absolute path of an otty checkout.",
    );
  }

  if (!isAbsolute(value)) {
    throw new Error(
      `OTTY_SOURCE_DIR must be an absolute path to the root of an otty checkout; got ${value}.`,
    );
  }

  const root = resolve(value);
  let isDirectory = false;

  try {
    isDirectory = statSync(root).isDirectory();
  } catch {
    isDirectory = false;
  }

  if (!isDirectory) {
    throw new Error(
      `OTTY_SOURCE_DIR does not point to a directory: ${root}. It must be the root of an otty checkout.`,
    );
  }

  return root;
}

/**
 * Read a text file of the OTTY checkout, failing with a message that names it.
 *
 * @param {string} ottySource root of the checkout
 * @param {string} relativePath path inside the checkout, with forward slashes
 */
export function readOttySourceFile(ottySource, relativePath) {
  const path = join(ottySource, ...relativePath.split("/"));

  try {
    if (!statSync(path).isFile()) throw new Error("not a file");
  } catch (cause) {
    throw new Error(
      `${relativePath} is missing from the otty checkout at ${ottySource} (OTTY_SOURCE_DIR). OTTY Lite is prepared from this file.`,
      { cause },
    );
  }

  return readFileSync(path, "utf8").replace(/^﻿/, "");
}

/**
 * The commit the checkout is at, read from `.git` without running git.
 * Returns undefined when it cannot be read cheaply.
 *
 * @param {string} ottySource root of the checkout
 */
export function readOttySourceCommit(ottySource) {
  try {
    const gitDirectory = join(ottySource, ".git");
    if (!statSync(gitDirectory).isDirectory()) return undefined;

    const head = readFileSync(join(gitDirectory, "HEAD"), "utf8").trim();
    if (/^[0-9a-f]{40}$/.test(head)) return head;

    const ref = head.match(/^ref:\s*(\S+)$/)?.[1];
    if (!ref) return undefined;

    const loosePath = join(gitDirectory, ...ref.split("/"));
    if (existsSync(loosePath)) {
      const commit = readFileSync(loosePath, "utf8").trim();
      return /^[0-9a-f]{40}$/.test(commit) ? commit : undefined;
    }

    const packedRefs = readFileSync(join(gitDirectory, "packed-refs"), "utf8");
    for (const line of packedRefs.split("\n")) {
      const [commit, name] = line.trim().split(" ");
      if (name === ref && /^[0-9a-f]{40}$/.test(commit)) return commit;
    }
  } catch {
    return undefined;
  }

  return undefined;
}
