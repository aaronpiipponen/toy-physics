// The fixed tick clock accumulator and the rolling step time statistics.
import { FIXED_DT } from "./world.js";

/** The maximum number of fixed ticks one frame may run. */
export const MAX_CATCHUP_TICKS = 5;

const STEP_SAMPLE_LIMIT = 60;

/**
 * Add elapsedSeconds to clock.accumulator, run stepOnce once per whole FIXED_DT up to
 * MAX_CATCHUP_TICKS times, drop the leftover accumulator time when the cap is reached, and
 * return the number of ticks run.
 */
export function advanceClock(clock, elapsedSeconds, stepOnce) {
  clock.accumulator += elapsedSeconds;
  let ticks = 0;
  while (clock.accumulator >= FIXED_DT && ticks < MAX_CATCHUP_TICKS) {
    stepOnce();
    clock.accumulator -= FIXED_DT;
    ticks += 1;
  }
  if (clock.accumulator >= FIXED_DT) clock.accumulator = 0;
  return ticks;
}

/**
 * Add one step duration in milliseconds to stats.samples, keep the newest STEP_SAMPLE_LIMIT
 * samples, and write their mean to stats.stepMs.
 */
export function recordStepMs(stats, ms) {
  stats.samples.push(ms);
  if (stats.samples.length > STEP_SAMPLE_LIMIT) stats.samples.shift();
  let total = 0;
  for (const sample of stats.samples) total += sample;
  stats.stepMs = total / stats.samples.length;
}
