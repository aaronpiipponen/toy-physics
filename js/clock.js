// Fixed tick advancement and step timing statistics for the frame loop.
import { FIXED_DT } from "./world.js";

/** Return the maximum catch-up ticks in one frame. */
export const MAX_CATCHUP_TICKS = 5;

/** Advance a fixed tick clock by elapsed seconds and return the ticks run. */
export function advanceClock(clock, elapsedSeconds, stepOnce) {
  clock.accumulator = (clock.accumulator ?? 0) + elapsedSeconds;
  let ticks = 0;
  while (clock.accumulator >= FIXED_DT && ticks < MAX_CATCHUP_TICKS) {
    stepOnce();
    clock.accumulator -= FIXED_DT;
    ticks += 1;
  }
  if (clock.accumulator >= FIXED_DT) clock.accumulator = 0;
  return ticks;
}

/** Record one step duration in milliseconds and update the rolling mean in stats.stepMs. The mean covers the last 60 samples. */
export function recordStepMs(stats, ms) {
  if (!Array.isArray(stats.samples)) stats.samples = [];
  stats.samples.push(ms);
  if (stats.samples.length > 60) stats.samples.shift();
  let total = 0;
  for (const sample of stats.samples) total += sample;
  stats.stepMs = total / stats.samples.length;
  return stats.stepMs;
}
