// Lite Terminal: the React copy of the OTTY terminal widget (spec, Decision 5).

export { TerminalPane, type TerminalPaneProps, type TerminalCursor } from "./TerminalPane";
export { CommandBlock, BlockFrame, type CommandBlockProps, type BlockBackground, type BlockCursor } from "./CommandBlock";
export { Prompt, type PromptProps } from "./Prompt";
export { BlockStatusLine, type BlockStatusLineProps } from "./BlockStatusLine";
export { BlockHeader, type BlockHeaderProps } from "./BlockHeader";
export { OutcomeIcon, type BlockOutcome } from "./BlockOutcome";
export { Spinner, type SpinnerProps } from "./Spinner";
export { ScrollMark, type ScrollMarkProps } from "./ScrollMark";
export { TerminalLine, type TerminalLineProps } from "./TerminalLine";
export {
  layoutPane,
  commandBlockText,
  promptLines,
  blockState,
  isFoldable,
  type TerminalBlock,
  type TerminalPrompt,
  type PaneLayout,
  type PaneLayoutInput,
  type PlacedBlock,
  type PlacedRow,
  type BlockText,
} from "./layout";
export {
  stateOf,
  durationText,
  finishedDurationText,
  runningDurationText,
  type Recording,
  type BlockState,
} from "./recording";
export { parseSgr, wrapLine, runCss, ansi256Color, plainLines, type SgrLine, type SgrRun, type SgrStyle } from "./sgr.mjs";
export * as metrics from "./metrics";
