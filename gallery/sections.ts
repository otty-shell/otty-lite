// Discovery of the gallery sections (see README.md for the contract).
import type { ComponentType } from "react";

/** What a section module exports as `meta`. */
export interface SectionMeta {
  /** Heading of the section and its entry in the table of contents. */
  title: string;
  /** Place on the page, low first: kit 100–199, terminal 200–299. */
  order: number;
  /** Names exported from src/kit/index.ts or src/terminal/index.ts that the section shows. */
  components: string[];
  /** Files of the Rust originals in the otty checkout, e.g. crates/ui/kit/src/components/session_row.rs. */
  rust: string[];
  /**
   * The section is wider than half the page (a 1200 px window or view):
   * OTTY Light is drawn under OTTY Dark instead of beside it. Default false.
   */
  wide?: boolean;
}

interface SectionModule {
  meta: SectionMeta;
  /** Draws the section in one theme; the page renders it in OTTY Dark and in OTTY Light. */
  default: ComponentType;
}

export interface GallerySection extends SectionMeta {
  /** Anchor of the section: the file name without `.tsx` (`#kit`, `#terminal`). */
  id: string;
  Section: ComponentType;
}

const modules = import.meta.glob<SectionModule>("./sections/*.tsx", { eager: true });

export const sections: GallerySection[] = Object.entries(modules)
  .map(([path, module]) => ({
    ...module.meta,
    id: path.replace(/^.*\//, "").replace(/\.tsx$/, ""),
    Section: module.default,
  }))
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
