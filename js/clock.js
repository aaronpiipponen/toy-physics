// The DOM free fixed tick clock and rolling step time statistics.
import { FIXED_DT } from "./world.js";

/** Maximum number of fixed ticks one frame runs while catching up. */
export const MAX_CATCHUP_TICKS = 5;

const STEP_SAMPLE_COUNT = 60;

/**
 * Add the elapsed time in seconds to clock.accumulator and call stepOnce once per whole FIXED_DT,
 * up to MAX_CATCHUP_TICKS times. When the cap is reached and the accumulator still holds a whole
 * FIXED_DT, reset it to zero. Return the number of ticks run.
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
 * Record one step duration in milliseconds in stats.samples and store the mean of the last
 * STEP_SAMPLE_COUNT samples in stats.stepMs. Return stats.stepMs.
 */
export function recordStepMs(stats, ms) {
  stats.samples.push(ms);
  if (stats.samples.length > STEP_SAMPLE_COUNT) stats.samples.shift();
  let total = 0;
  for (const sample of stats.samples) total += sample;
  stats.stepMs = total / stats.samples.length;
  return stats.stepMs;
}
