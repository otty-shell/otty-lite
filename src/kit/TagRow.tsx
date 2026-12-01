import { Button } from "./Button";
import { Chip } from "./Chip";
import "./kit.css";

export interface TagRowProps {
  /** The tags as the user reads them, `key:value`, e.g. "Status:running". */
  tags: string[];
  /** Tooltip of the cross of each chip (`remove_label`). Default "Remove this tag". */
  removeLabel?: string;
  /** Text of the button at the end of the row (`clear_all_label`). Default "Clear all". */
  clearAllLabel?: string;
  /** Without an action handler the chips have no cross and the button is disabled. */
  interactive?: boolean;
  /**
   * Width of the row in px. With it each chip wraps its text within it
   * (`Chip::wrap_within` with the row's width, as the Rust row hands each
   * chip the width it gets) instead of being cut at the row edge.
   */
  width?: number;
  /** Index of the tag whose cross is under the pointer. */
  hoveredCross?: number;
  /** Pointer over "Clear all". */
  clearAllHovered?: boolean;
}

/**
 * `TagRow` (tag_row.rs): the tags of a TagSearch as mono chips with a clear
 * cross, then a small ghost "Clear all" button; SPACE_2 (6) apart, wrapping
 * onto lines SPACE_2 apart. With no tags it draws nothing and takes no room.
 */
export function TagRow({
  tags,
  removeLabel = "Remove this tag",
  clearAllLabel = "Clear all",
  interactive = true,
  width,
  hoveredCross,
  clearAllHovered = false,
}: TagRowProps) {
  if (tags.length === 0) return null;

  return (
    <div className="otl-tag-row" style={width === undefined ? undefined : { width }}>
      {tags.map((tag, index) => (
        <Chip
          key={`${tag} ${index}`}
          label={tag}
          mono
          clearLabel={interactive ? removeLabel : undefined}
          clearHovered={hoveredCross === index}
          wrapWithin={width}
        />
      ))}
      <Button label={clearAllLabel} kind="ghost" size="small" hovered={clearAllHovered} disabled={!interactive} />
    </div>
  );
}
