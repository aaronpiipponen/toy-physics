// DOM free fixed-tick accumulator that turns elapsed wall time into capped simulation steps.
import { FIXED_DT } from "./world.js";

/** Return the maximum number of catch-up ticks one clock advance may run for a frame. */
export const MAX_CATCHUP_TICKS = 5;

const EPSILON = 1e-9;

/** Create a fixed-tick clock with no accumulated time. */
export function createClock() {
  return { accumulator: 0 };
}

/** Clear a clock's accumulated time in place and return it. */
export function resetClock(clock) {
  clock.accumulator = 0;
  return clock;
}

/**
 * Add `elapsed` seconds of wall time to the clock and call `step()` for each whole fixed tick,
 * running at most `MAX_CATCHUP_TICKS` steps. Excess backlog beyond the cap is dropped. Returns the
 * number of steps run. Neglects no elapsed time; a non-positive elapsed advances nothing.
 */
export function advanceClock(clock, elapsed, step) {
  if (!Number.isFinite(elapsed)) throw new Error("elapsed time must be finite");
  if (elapsed <= 0) return 0;
  clock.accumulator += elapsed;
  let ticks = 0;
  while (clock.accumulator + EPSILON >= FIXED_DT && ticks < MAX_CATCHUP_TICKS) {
    step();
    clock.accumulator -= FIXED_DT;
    ticks += 1;
  }
  if (clock.accumulator < 0) clock.accumulator = 0;
  if (clock.accumulator + EPSILON >= FIXED_DT) clock.accumulator = 0;
  return ticks;
}
