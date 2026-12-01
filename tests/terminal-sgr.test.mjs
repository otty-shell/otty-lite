import assert from "node:assert/strict";
import test from "node:test";
import {
  ANSI_COLOR_NAMES,
  ansi256Color,
  applySgr,
  parseSgr,
  plainLines,
  runCss,
  wrapLine,
} from "../src/terminal/sgr.mjs";

const ESC = "\x1b";

/** The single run of the single line of `input`. */
function onlyRun(input) {
  const lines = parseSgr(input);
  assert.equal(lines.length, 1, "one line");
  assert.equal(lines[0].runs.length, 1, "one run");
  return lines[0].runs[0];
}

test("the eight colors and their bright forms map to the theme's ansi variables", () => {
  ANSI_COLOR_NAMES.forEach((name, index) => {
    assert.equal(onlyRun(`${ESC}[${30 + index}mx`).style.fg, `var(--ansi-${name})`);
    assert.equal(onlyRun(`${ESC}[${40 + index}mx`).style.bg, `var(--ansi-${name})`);
    assert.equal(onlyRun(`${ESC}[${90 + index}mx`).style.fg, `var(--ansi-bright-${name})`);
    assert.equal(onlyRun(`${ESC}[${100 + index}mx`).style.bg, `var(--ansi-bright-${name})`);
  });
});

test("256 colors: 0-15 are the theme's, then the cube and the grays of build_ansi256_colors", () => {
  assert.equal(ansi256Color(1), "var(--ansi-red)");
  assert.equal(ansi256Color(9), "var(--ansi-bright-red)");
  assert.equal(ansi256Color(16), "#000000");
  // 16 + 36r + 6g + b: each step is 0 or n * 40 + 55.
  assert.equal(ansi256Color(196), "#ff0000");
  assert.equal(ansi256Color(67), "#5f87af");
  assert.equal(ansi256Color(231), "#ffffff");
  // Grays: 232 + i is i * 10 + 8.
  assert.equal(ansi256Color(232), "#080808");
  assert.equal(ansi256Color(244), "#808080");
  assert.equal(ansi256Color(255), "#eeeeee");
  assert.equal(ansi256Color(256), undefined);

  assert.equal(onlyRun(`${ESC}[38;5;67mx`).style.fg, "#5f87af");
  assert.equal(onlyRun(`${ESC}[48;5;244mx`).style.bg, "#808080");
  assert.equal(onlyRun(`${ESC}[38;5;2mx`).style.fg, "var(--ansi-green)");
  assert.equal(onlyRun(`${ESC}[38:5:196mx`).style.fg, "#ff0000");
});

test("truecolor, with semicolons and with colons", () => {
  assert.equal(onlyRun(`${ESC}[38;2;255;128;0mx`).style.fg, "#ff8000");
  assert.equal(onlyRun(`${ESC}[48;2;1;2;3mx`).style.bg, "#010203");
  assert.equal(onlyRun(`${ESC}[38:2:10:20:30mx`).style.fg, "#0a141e");
  assert.equal(onlyRun(`${ESC}[38:2::10:20:30mx`).style.fg, "#0a141e");
  // A truecolor color does not swallow the parameters after it.
  assert.deepEqual(onlyRun(`${ESC}[38;2;1;2;3;1mx`).style, { fg: "#010203", bold: true });
});

test("resets: 0, empty, default colors and the off codes", () => {
  const [line] = parseSgr(`${ESC}[1;31ma${ESC}[0mb${ESC}[32mc${ESC}[md`);
  assert.deepEqual(
    line.runs.map((run) => [run.text, run.style]),
    [
      ["a", { bold: true, fg: "var(--ansi-red)" }],
      ["b", {}],
      ["c", { fg: "var(--ansi-green)" }],
      ["d", {}],
    ],
  );

  assert.deepEqual(applySgr({ fg: "x", bg: "y" }, "39"), { bg: "y" });
  assert.deepEqual(applySgr({ fg: "x", bg: "y" }, "49"), { fg: "x" });
  assert.deepEqual(applySgr({ bold: true, dim: true, italic: true }, "22"), { italic: true });
  assert.deepEqual(applySgr({ italic: true, underline: true, inverse: true }, "23;24;27"), {});
});

test("combined parameters set every attribute at once", () => {
  assert.deepEqual(onlyRun(`${ESC}[1;2;3;4;7;33;44mx`).style, {
    bold: true,
    dim: true,
    italic: true,
    underline: true,
    inverse: true,
    fg: "var(--ansi-yellow)",
    bg: "var(--ansi-blue)",
  });
  assert.deepEqual(onlyRun(`${ESC}[0;1;38;5;208;48;2;0;0;0mx`).style, {
    bold: true,
    fg: "#ff8700",
    bg: "#000000",
  });
  assert.equal(onlyRun(`${ESC}[4:0mx`).style.underline, false);
  assert.equal(onlyRun(`${ESC}[4:3mx`).style.underline, true);
});

test("bold keeps the color; dim draws the foreground at 70 %; inverse swaps after dim", () => {
  assert.deepEqual(runCss({ bold: true, fg: "var(--ansi-red)" }), {
    color: "var(--ansi-red)",
    background: undefined,
    fontWeight: 700,
    fontStyle: undefined,
  });
  assert.equal(runCss({ dim: true, fg: "var(--ansi-red)" }).color, "color-mix(in srgb, var(--ansi-red) 70%, transparent)");
  assert.equal(runCss({ dim: true }).color, "color-mix(in srgb, var(--ansi-foreground) 70%, transparent)");
  assert.deepEqual(runCss({ inverse: true }), {
    color: "var(--ansi-background)",
    background: "var(--ansi-foreground)",
    fontWeight: undefined,
    fontStyle: undefined,
  });
  assert.deepEqual(runCss({ inverse: true, dim: true, fg: "var(--ansi-green)", bg: "var(--ansi-black)" }), {
    color: "var(--ansi-black)",
    background: "color-mix(in srgb, var(--ansi-green) 70%, transparent)",
    fontWeight: undefined,
    fontStyle: undefined,
  });
  assert.equal(runCss({ italic: true }).fontStyle, "italic");
});

test("OSC, DCS and CSI other than SGR are stripped", () => {
  const input =
    `${ESC}]0;user@host: ~${ESC}\\` + // window title, ended by ST
    `${ESC}]133;A\x07` + // prompt mark, ended by BEL
    `${ESC}[?2004h` + // bracketed paste
    `${ESC}[2J${ESC}[H` + // clear and home
    `${ESC}(B` + // charset
    `${ESC}P1$r0m${ESC}\\` + // DCS
    `${ESC}]8;;https://example.com${ESC}\\link${ESC}]8;;${ESC}\\` + // hyperlink
    `${ESC}[3Ctext${ESC}[?25l\x07`;
  assert.deepEqual(plainLines(input), ["linktext"]);
});

test("a lone CR overwrites the line and erase-in-line clears it", () => {
  assert.deepEqual(plainLines("progress 10%\rprogress 99%\n"), ["progress 99%"]);
  assert.deepEqual(plainLines("long old text\rnew\n"), ["newg old text"]);
  assert.deepEqual(plainLines(`long old text\rnew${ESC}[K\n`), ["new"]);
});

test("CRLF and LF end lines; a last line break adds no empty line", () => {
  assert.deepEqual(plainLines("a\r\nb\nc\r\n"), ["a", "b", "c"]);
  assert.deepEqual(plainLines("a\r\n\r\nb"), ["a", "", "b"]);
  assert.deepEqual(parseSgr(""), []);
});

test("tabs move to the next stop of 8 columns", () => {
  assert.deepEqual(plainLines("a\tb\n"), ["a       b"]);
  assert.deepEqual(plainLines("abcdefgh\ti\n"), ["abcdefgh        i"]);
  assert.deepEqual(plainLines("\tx\n"), ["        x"]);
  const [line] = parseSgr(`${ESC}[31ma${ESC}[0m\tb`);
  assert.deepEqual(
    line.runs.map((run) => [run.column, run.text]),
    [
      [0, "a"],
      [1, "       b"],
    ],
  );
});

test("runs keep their columns; wide characters take two", () => {
  const [line] = parseSgr(`日本${ESC}[32mok`);
  assert.deepEqual(
    line.runs.map((run) => [run.column, run.width, run.text]),
    [
      [0, 4, "日本"],
      [4, 2, "ok"],
    ],
  );
  assert.equal(line.width, 6);
});

test("trailing blanks without a background are left out, colored blanks stay", () => {
  assert.equal(parseSgr("ab   \n")[0].width, 2);
  assert.equal(parseSgr(`ab${ESC}[41m  ${ESC}[0m  \n`)[0].width, 4);
});

test("a prompt keeps its trailing space, so the cursor of an empty prompt stands one cell after it", () => {
  // robbyrussell outside a repository: "➜  ~ " (prompt.mjs); the shell printed the last space.
  const prompt = `${ESC}[01;32m➜ ${ESC}[00m ${ESC}[36m~${ESC}[00m `;
  assert.equal(parseSgr(prompt)[0].width, 4, "by default the trailing blank is left out");
  const [line] = parseSgr(prompt, { keepTrailingBlanks: true });
  assert.equal(line.width, 5, "the cursor column is after the space, not right after ~");
  assert.equal(line.runs.map((run) => run.text).join(""), "➜  ~ ");
  // Text typed after it is unchanged either way.
  assert.equal(parseSgr(`${prompt}ls`, { keepTrailingBlanks: true })[0].width, 7);
  // Every line keeps its blanks, colored or not.
  assert.deepEqual(
    parseSgr("ab  \ncd \n", { keepTrailingBlanks: true }).map((row) => row.width),
    [4, 3],
  );
});

test("wrapLine cuts a line at the width of the pane", () => {
  const [line] = parseSgr(`abc${ESC}[31mdefg${ESC}[0m`);
  const rows = wrapLine(line, 3);
  assert.deepEqual(
    rows.map((row) => row.runs.map((run) => [run.column, run.text, run.style.fg])),
    [[[0, "abc", undefined]], [[0, "def", "var(--ansi-red)"]], [[0, "g", "var(--ansi-red)"]]],
  );
  assert.deepEqual(wrapLine(line, 80), [line]);
  // A wide character that does not fit goes to the next row.
  assert.deepEqual(
    wrapLine(parseSgr("ab日")[0], 3).map((row) => row.runs.map((run) => run.text)),
    [["ab"], ["日"]],
  );
});
