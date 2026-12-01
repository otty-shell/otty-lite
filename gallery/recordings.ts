// Recordings written for the gallery: made-up commands in a made-up project
// (`~/demo`, user `dev`), with the colors the programs would print. They
// cover what the terminal widget draws: a success, a failure, a running
// command, a long output that leaves the pane, and the SGR palette.
import type { Recording } from "../src/terminal";

const ESC = "\x1b";
const reset = `${ESC}[0m`;

/** Lines as a terminal receives them: each ends with `\r\n`. */
function lines(rows: string[]): string {
  return rows.map((row) => `${row}\r\n`).join("");
}

/** The made-up project the Recordings run in. */
export const PROJECT = "~/demo";

/**
 * A zsh prompt in the look of oh-my-zsh's robbyrussell theme: the arrow
 * green after a success and red after a failure, the folder in cyan, then
 * the git branch inside the project.
 */
export function prompt({ exit = 0, cwd = PROJECT }: { exit?: number; cwd?: string } = {}): string {
  const folder = cwd === "~" ? "~" : cwd.split("/").pop();
  const git = cwd === PROJECT ? `${ESC}[01;34mgit:(${ESC}[31mmain${ESC}[34m)${ESC}[00m ` : "";
  return `${ESC}[01;${exit === 0 ? 32 : 31}m➜ ${ESC}[00m ${ESC}[36m${folder}${ESC}[00m ${git}`;
}

const dir = (name: string) => `${ESC}[01;34m${name}${reset}`;
const ok = `${ESC}[32mok${reset}`;
const failed = `${ESC}[31mFAILED${reset}`;

/** `ls` with GNU ls colors: folders bold blue. */
export const ls: Recording = {
  command: "ls",
  cwd: PROJECT,
  exit: 0,
  durationMs: 3,
  prompt: prompt(),
  output: lines([`${dir("docs")}  ${dir("src")}  ${dir("tests")}  package.json  README.md`]),
};

/** A mistyped command: `zsh: command not found`, exit code 127. */
export const typo: Recording = {
  command: "sl",
  cwd: PROJECT,
  exit: 127,
  durationMs: 4,
  prompt: prompt(),
  output: lines(["zsh: command not found: sl"]),
};

const testNames = [
  "parser reads an empty file",
  "parser reads a comment",
  "parser keeps the order of keys",
  "parser rejects a key without a value",
  "writer quotes a value with spaces",
  "writer keeps comments",
  "writer ends the file with a new line",
  "merge keeps the newer value",
  "merge adds missing keys",
  "merge leaves the left file alone",
  "cli prints the version",
  "cli prints help without arguments",
  "cli fails on a missing file",
  "cli reads from stdin",
  "cli writes to stdout",
  "watch sees a changed file",
  "watch ignores a temporary file",
  "watch stops on Ctrl C",
];

/** A test run that passes, long enough to leave a 10-row pane: its start scrolls above it. */
export const testsPassed: Recording = {
  command: "npm test",
  cwd: PROJECT,
  exit: 0,
  durationMs: 2_140,
  prompt: prompt(),
  output: lines([
    "",
    "> demo@1.0.0 test",
    "> node --test",
    "",
    ...testNames.map((name) => `${ok} ${name}`),
    "",
    `tests ${testNames.length}, pass ${testNames.length}, fail 0`,
  ]),
};

/** A test run with one failure and its diff: exit code 1. */
export const testsFailed: Recording = {
  command: "npm test -- merge",
  cwd: PROJECT,
  exit: 1,
  durationMs: 860,
  prompt: prompt(),
  output: lines([
    "",
    "> demo@1.0.0 test",
    "> node --test merge",
    "",
    `${ok} merge keeps the newer value`,
    `${failed} merge adds missing keys`,
    `${ok} merge leaves the left file alone`,
    "",
    "  merge adds missing keys",
    "  Expected values to be strictly deep-equal:",
    `  ${ESC}[32m+ actual${reset} ${ESC}[31m- expected${reset}`,
    "",
    "    {",
    "      name: 'demo',",
    `  ${ESC}[32m+   port: 8080${reset}`,
    `  ${ESC}[31m-   port: 8080,${reset}`,
    `  ${ESC}[31m-   host: 'localhost'${reset}`,
    "    }",
    "",
    "      at tests/merge.test.mjs:21:10",
    "",
    "tests 3, pass 2, fail 1",
  ]),
};

/** A build still running: the progress line ends with `\r`, drawn over itself. */
export const buildRunning: Recording = {
  command: "npm run build",
  cwd: PROJECT,
  durationMs: 14_200,
  prompt: prompt(),
  output:
    lines(["", "> demo@1.0.0 build", "> node scripts/build.mjs", "", "bundling src/index.ts", "bundling src/cli.ts"]) +
    `${ESC}[1m${ESC}[96mbuilding${reset} [==========>          ] 12/24 files\r`,
};

/** A palette check in the home folder: the 16 colors, text styles, a 256-color ramp and truecolor. */
export const colorCheck: Recording = {
  command: "./colors.sh",
  cwd: "~",
  exit: 0,
  durationMs: 5,
  prompt: prompt({ cwd: "~" }),
  output: lines([
    [30, 31, 32, 33, 34, 35, 36, 37].map((code) => `${ESC}[${code}m██${reset}`).join("") +
      " " +
      [90, 91, 92, 93, 94, 95, 96, 97].map((code) => `${ESC}[${code}m██${reset}`).join(""),
    `${ESC}[1mbold${reset} ${ESC}[2mdim${reset} ${ESC}[3mitalic${reset} ${ESC}[4munderline${reset} ${ESC}[7minverse${reset} ${ESC}[1;2;31mbold dim red${reset}`,
    Array.from({ length: 24 }, (_, index) => `${ESC}[48;5;${232 + index}m ${reset}`).join("") +
      " " +
      Array.from({ length: 6 }, (_, index) => `${ESC}[48;5;${16 + index * 43}m  ${reset}`).join("") +
      " " +
      Array.from({ length: 16 }, (_, index) => `${ESC}[48;2;${index * 16};120;${255 - index * 16}m ${reset}`).join(""),
  ]),
};
