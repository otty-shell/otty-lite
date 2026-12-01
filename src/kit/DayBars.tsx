import { TooltipBubble, type TooltipText } from "./Tooltip";
import { cx } from "./cx";
import "./kit.css";

/**
 * One day of a DayBars (`bar`, `bar_with_part`): its value, the tooltip of its
 * bar, e.g. "2026-11-13: 2.9M tokens" or a `TooltipText` with rows of what the
 * bar is made of, and the part of it lit in the accent at its bottom.
 */
export interface DayBar {
  value: number;
  tip: TooltipText;
  /** The share of `value` lit in the accent, e.g. the tokens of one project (`bar_with_part`). */
  part?: number;
}

export interface DayBarsProps {
  /** One bar per day, oldest first and today last. */
  bars: DayBar[];
  /** The first and the last day under the baseline, e.g. ["2026-10-20", "Today"] (`axis`). */
  axis?: [string, string];
  /** The bar in the accent in place of the last one, e.g. the current hour (`current`). */
  current?: number;
  /** Every bar in text-faint, today's too: numbers that are no longer current (`muted`). */
  muted?: boolean;
  /** Bar under the pointer: its tooltip shows above the bars. */
  hovered?: number;
}

/** Height of the bars' area (`HEIGHT`). */
const HEIGHT = 96;
/** Room left above the highest bar (`TOP_ROOM`). */
const TOP_ROOM = 4;
/** The least height of a bar above zero (`MIN_BAR`). */
const MIN_BAR = 2;

/**
 * Heights of the bars of `values` in an area `height` px high (`bar_heights`,
 * day_bars.rs): the highest reaches the top room, the others in proportion,
 * a value above zero at least `MIN_BAR`; zero and less have no bar.
 */
export function dayBarHeights(values: number[], height: number): number[] {
  const highest = values.filter((value) => value > 0).reduce((most, value) => Math.max(most, value), 0);
  const room = Math.max(0, height - TOP_ROOM);
  return values.map((value) => {
    if (highest <= 0 || Number.isNaN(value) || value <= 0) return 0;
    return Math.max(MIN_BAR, Math.round((value / highest) * room));
  });
}

/**
 * How high the lit `part` of a bar of `value`, `height` high, is drawn
 * (`part_height`, day_bars.rs): its share of the bar, at least `MIN_BAR`
 * above zero, never higher than the bar.
 */
export function dayBarPartHeight(height: number, value: number, part: number): number {
  if (value <= 0 || Number.isNaN(part) || part <= 0 || height <= 0) return 0;
  const lit = Math.round(height * Math.min(part / value, 1));
  return Math.min(Math.max(lit, Math.min(MIN_BAR, height)), height);
}

/**
 * `DayBars` (day_bars.rs): one bar per day in a `HEIGHT` (96) area on a 1px
 * `line` baseline, `BAR_GAP` (4) apart, `BAR_RADIUS` (2) at the top; the
 * current bar (`current`, else the last) in accent, the others in text-faint;
 * with lit parts (`bar_with_part`) only the parts are accent, at the bottom
 * of each bar. The tooltip shows SPACE_1 (4) above the bar's hover area,
 * the whole height of the bars (`tooltip_above`). The axis labels CAPTION
 * (11.5px) text-muted, SPACE_2 (6) under the baseline.
 */
export function DayBars({ bars, axis, current, muted = false, hovered }: DayBarsProps) {
  const heights = dayBarHeights(
    bars.map((bar) => bar.value),
    HEIGHT,
  );
  const hasParts = bars.some((bar) => bar.part !== undefined);
  const accent = hasParts ? undefined : (current ?? (bars.length > 0 ? bars.length - 1 : undefined));
  return (
    <div className="otl-day-bars">
      <div className="otl-day-bars__bars" style={{ height: HEIGHT }}>
        {bars.map((bar, index) => {
          const height = heights[index];
          const lit = bar.part === undefined ? 0 : dayBarPartHeight(height, bar.value, bar.part);
          const isCurrent = index === accent && !muted;
          return (
            <span key={index} className="otl-day-bars__day" data-day-index={index}>
              {height - lit > 0 ? <span className={cx("otl-day-bars__bar", isCurrent && "is-current")} style={{ height: height - lit }} /> : null}
              {lit > 0 ? <span className={cx("otl-day-bars__bar is-current", lit < height && "is-under")} style={{ height: lit }} /> : null}
              {hovered === index ? (
                <TooltipBubble label={bar.tip} className="otl-day-bars__tip" />
              ) : null}
            </span>
          );
        })}
      </div>
      <div className="otl-day-bars__baseline" />
      {axis ? (
        <div className="otl-day-bars__axis">
          <span>{axis[0]}</span>
          <span>{axis[1]}</span>
        </div>
      ) : null}
    </div>
  );
}
