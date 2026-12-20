// Fixed-tick clock accumulator and rolling step-time statistics for the frame loop.
import { FIXED_DT } from "./world.js";

/** The maximum number of fixed ticks one frame runs before it drops the catch-up remainder. */
export const MAX_CATCHUP_TICKS = 5;

/**
 * Add the elapsed seconds to `clock.accumulator` and call `stepOnce` once per whole `FIXED_DT`
 * up to `MAX_CATCHUP_TICKS` times. When the accumulator still holds a whole tick after the cap,
 * the leftover is dropped. Returns the number of ticks run.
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
 * Add one step duration in milliseconds to `stats.samples`, keep the last 60 samples, and write
 * their mean in milliseconds to `stats.stepMs`.
 */
export function recordStepMs(stats, ms) {
  stats.samples.push(ms);
  if (stats.samples.length > 60) stats.samples.shift();
  let total = 0;
  for (const sample of stats.samples) total += sample;
  stats.stepMs = total / stats.samples.length;
}
