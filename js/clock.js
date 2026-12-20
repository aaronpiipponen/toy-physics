// Fixed-tick clock and step timing statistics for the frame loop.
import { FIXED_DT } from "./world.js";

/** Maximum number of fixed ticks a single frame runs, so a long stall does not spiral. */
export const MAX_CATCHUP_TICKS = 5;

/**
 * Add elapsedSeconds to clock.accumulator and call stepOnce once per whole fixed tick, at most
 * MAX_CATCHUP_TICKS times. When that limit is reached, the leftover accumulator is dropped.
 * Return the number of ticks run.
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
 * Record one step duration in milliseconds in stats.samples and set stats.stepMs to the mean of
 * the last 60 samples, discarding older samples.
 */
export function recordStepMs(stats, ms) {
  stats.samples.push(ms);
  if (stats.samples.length > 60) stats.samples.shift();
  let total = 0;
  for (const sample of stats.samples) total += sample;
  stats.stepMs = total / stats.samples.length;
}
