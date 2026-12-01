/**
 * Every character a family keeps, e.g. `subsetText("JetBrains")` for the terminal font.
 * @param {string | FontFamily} family Its directory name, or the family itself.
 * @returns {string}
 */
export function subsetText(family: string | FontFamily): string;
/** The subset font families. @type {FontFamily[]} */
export const families: FontFamily[];
/**
 * An inclusive range of code points.
 */
export type CodePointRange = readonly [first: number, last: number];
export type FontFamily = {
    /**
     * Folder of the family under src/assets/fonts, e.g. "JetBrains".
     */
    directory: string;
    /**
     * Its files, without the .woff2.
     */
    files: string[];
    /**
     * Code points it keeps.
     */
    ranges: CodePointRange[];
    /**
     * Single characters it keeps besides the ranges.
     */
    symbols: string[];
};
