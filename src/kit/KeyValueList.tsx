import type { ReactNode } from "react";
import { WrappedText, type Value } from "./WrappedText";
import { cx } from "./cx";
import "./kit.css";

export type { Value, ValuePart } from "./WrappedText";

/**
 * One fact of a KeyValueList: a key and its value of text and links
 * (`entry`, `entry_parts`), or a key and any element in place of the text,
 * such as chips (`entry_element`).
 */
export type KeyValueEntry =
  | {
      key: string;
      /** Plain text, or text and links in order, e.g. `[{ text: "bridge", link: true }, { text: ", " }, ...]`. */
      value: Value;
    }
  | {
      key: string;
      /** Any element beside the key, e.g. a row of chips; under the key in a narrow list. */
      element: ReactNode;
    };

export interface KeyValueListProps {
  entries: KeyValueEntry[];
  /**
   * Each value under its key. By default the list stacks by itself when it
   * is narrower than `KEY_VALUE_STACK_BELOW` (264px), as the Rust list does.
   */
  stacked?: boolean;
}

export interface KeyValueEntryViewProps {
  entry: KeyValueEntry;
  stacked?: boolean;
}

/**
 * One entry (`entry_view` and `keyed` in key_value_list.rs): the muted
 * 12.5px key (`TEXT_SIZE`), `KEY_VALUE_KEY` (96) wide and wrapping at any
 * character, SPACE_3 (8) left of the value: mono 12.5px text-body
 * WrappedText, or the element; stacked, the value SPACE_1 (4) under its key.
 */
export function KeyValueEntryView({ entry, stacked }: KeyValueEntryViewProps) {
  return (
    <div className={cx("otl-key-value", stacked && "is-stacked")}>
      <span className="otl-key-value__key">{entry.key}</span>
      {"element" in entry ? (
        <div className="otl-key-value__element">{entry.element}</div>
      ) : (
        <WrappedText value={entry.value} className="otl-key-value__value" />
      )}
    </div>
  );
}

/**
 * `KeyValueList` (key_value_list.rs): facts about one item, SPACE_3 (8)
 * apart: muted keys at a fixed width (`KEY_VALUE_KEY`, 96) and mono values
 * that wrap at spaces, slashes, dashes, colons and dots first. Below
 * `KEY_VALUE_STACK_BELOW` (264) wide each value sits under its key. As tall
 * as its entries.
 */
export function KeyValueList({ entries, stacked }: KeyValueListProps) {
  return (
    <div className="otl-key-value-list">
      {entries.map((entry, index) => (
        <KeyValueEntryView key={`${entry.key} ${index}`} entry={entry} stacked={stacked} />
      ))}
    </div>
  );
}
