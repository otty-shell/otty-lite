import type { CSSProperties } from "react";

/**
 * The kit fonts of crates/ui/kit/src/fonts.rs: `UI` (Noto Sans Regular),
 * `UI_MEDIUM`, `UI_SEMIBOLD`, `MONO` (JetBrainsMono Nerd Font Mono Regular)
 * and `MONO_BOLD`.
 */
export type KitFont = "ui" | "ui-medium" | "ui-semibold" | "mono" | "mono-bold";

const FONTS: Record<KitFont, CSSProperties> = {
  ui: { fontFamily: "var(--font-ui)", fontWeight: 400 },
  "ui-medium": { fontFamily: "var(--font-ui)", fontWeight: 500 },
  "ui-semibold": { fontFamily: "var(--font-ui)", fontWeight: 600 },
  mono: { fontFamily: "var(--font-mono)", fontWeight: 400 },
  "mono-bold": { fontFamily: "var(--font-mono)", fontWeight: 700 },
};

/** The CSS family and weight of `font`. */
export function fontStyle(font: KitFont): CSSProperties {
  return FONTS[font];
}
