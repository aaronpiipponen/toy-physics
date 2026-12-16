// The fixed tick clock and the rolling step time mean.
import { FIXED_DT } from "./world.js";

/** The most fixed ticks one frame runs. */
export const MAX_CATCHUP_TICKS = 5;

/**
 * Add elapsed seconds to the accumulator and run one fixed tick per whole FIXED_DT, up to MAX_CATCHUP_TICKS ticks.
 * Drop the leftover time when the cap stops the loop.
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
 * Record one step duration in milliseconds.
 * Set stepMs to the mean of the last 60 samples.
 */
export function recordStepMs(stats, ms) {
  if (!Array.isArray(stats.samples)) stats.samples = [];
  stats.samples.push(ms);
  while (stats.samples.length > 60) stats.samples.shift();
  let total = 0;
  for (const sample of stats.samples) total += sample;
  stats.stepMs = total / stats.samples.length;
  return stats.stepMs;
}
