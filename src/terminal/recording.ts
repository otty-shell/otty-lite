// A Recording: the output of one command, raw text with SGR escape
// sequences, shown by the Lite Terminal as one command block. The project
// that shows them writes its Recordings: they look like what the program
// prints, but need not be captured from a real session.

/** One command, its output and how it ended, as a Scene shows it in a command block. */
export interface Recording {
  /** The command line as typed, e.g. `cargo test`. Several lines are joined with spaces in the sticky header. */
  command: string;
  /** Working directory the command ran in. Informational; the prompt shows what the shell drew. */
  cwd?: string;
  /** Exit code. Absent while the command runs (or when the shell sent none, see {@link BlockState}). */
  exit?: number;
  /** How long the command ran, in milliseconds. */
  durationMs?: number;
  /** Raw prompt text with SGR, drawn before the command on its line, e.g. `"\x1b[1;32m→\x1b[0m \x1b[36m~\x1b[0m "`. */
  prompt?: string;
  /** Raw output with SGR escape sequences. */
  output: string;
}

/**
 * How the command of a block ended, as `BlockOutcome`
 * (crates/ui/kit/src/components/block_outcome.rs) names it: `ok` is exit
 * code 0, `failed` any other code, `running` a command still running and
 * `unknown` a finished command whose shell sent no exit code (no icon).
 */
export type BlockState = "running" | "ok" | "failed" | "unknown";

/** The state of `recording` when no state is given: running without an exit code. */
export function stateOf(recording: Recording): BlockState {
  if (recording.exit === undefined) return "running";
  return recording.exit === 0 ? "ok" : "failed";
}

/**
 * How long a finished command took, as `finished_duration_text`
 * (crates/app/features/terminal/src/block_duration.rs) writes it: `0.2 s`
 * under a minute (cut, not rounded), `1 m 12 s`, `1 h 04 m`.
 */
export function finishedDurationText(elapsedMs: number): string {
  const elapsed = Math.max(0, Math.trunc(elapsedMs));
  if (elapsed < 60_000) {
    return `${Math.trunc(elapsed / 1000)}.${Math.trunc((elapsed % 1000) / 100)} s`;
  }
  return minutesOrHoursText(elapsed);
}

/** How long a running command has run: whole seconds (`12 s`) under a minute (`running_duration_text`). */
export function runningDurationText(elapsedMs: number): string {
  const elapsed = Math.max(0, Math.trunc(elapsedMs));
  if (elapsed < 60_000) return `${Math.trunc(elapsed / 1000)} s`;
  return minutesOrHoursText(elapsed);
}

function minutesOrHoursText(elapsedMs: number): string {
  const totalSeconds = Math.trunc(elapsedMs / 1000);
  const totalMinutes = Math.trunc(totalSeconds / 60);
  if (totalMinutes < 60) {
    return `${totalMinutes} m ${String(totalSeconds % 60).padStart(2, "0")} s`;
  }
  return `${Math.trunc(totalMinutes / 60)} h ${String(totalMinutes % 60).padStart(2, "0")} m`;
}

/** The duration text of a block in `state` after `durationMs` (`0.0 s` / `0 s` when unknown). */
export function durationText(state: BlockState, durationMs = 0): string {
  return state === "running" ? runningDurationText(durationMs) : finishedDurationText(durationMs);
}

// English strings of crates/app/i18n/src/locales/en.json.

/** `tpl_block_exit_code`. */
export function exitCodeText(code: number): string {
  return `exit ${code}`;
}

/** `block_running`. */
export const RUNNING_TEXT = "running";

/** `block_one_line_hidden` / `tpl_block_lines_hidden`. */
export function linesHiddenText(count: number): string {
  return count === 1 ? "1 line hidden" : `${count} lines hidden`;
}

/** `block_one_line_above` / `tpl_block_lines_above`. */
export function linesAboveText(count: number): string {
  return count === 1 ? "1 line above" : `${count} lines above`;
}

/** `block_collapse`, `block_expand`, `block_go_to_start`: the tooltips, used as accessible names. */
export const COLLAPSE_TEXT = "Collapse this block";
export const EXPAND_TEXT = "Expand this block";
export const GO_TO_START_TEXT = "Go to the start of this block";

/** The command on one line, as the sticky header shows it (`sticky_header` in crates/app/features/terminal/src/model.rs). */
export function commandOnOneLine(command: string): string {
  return command
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .join(" ");
}
