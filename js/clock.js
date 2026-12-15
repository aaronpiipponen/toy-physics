// DOM-free fixed-tick clock: elapsed time is converted to a capped number of fixed ticks per frame.

/** Maximum catch-up ticks run in one frame; excess accumulated time is discarded so a long frame never spirals. */
export const MAX_CATCHUP_TICKS = 5;

/** Create a clock state holding the leftover accumulated seconds, the frame-rate estimate and the rolling mean step time in milliseconds. The fixed tick length in seconds is passed to advanceClock. */
export function createClock() {
  return { accumulator: 0, fps: 0, stepMsMean: 0, frames: 0, steps: 0 };
}

/**
 * Advance a clock by elapsedSeconds at the given fixed tick length and return how many ticks to run, between 0 and MAX_CATCHUP_TICKS. The leftover stays in the clock unless the cap discards it. Non-finite or negative elapsed time throws.
 */
export function advanceClock(clock, elapsedSeconds, fixedDt) {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) throw new Error("elapsed time must be a finite non-negative number");
  if (!(fixedDt > 0)) throw new Error("fixed tick length must be positive");
  clock.accumulator += elapsedSeconds;
  let ticks = Math.floor(clock.accumulator / fixedDt);
  if (ticks > MAX_CATCHUP_TICKS) {
    ticks = MAX_CATCHUP_TICKS;
    clock.accumulator = 0;
  } else {
    clock.accumulator -= ticks * fixedDt;
    if (clock.accumulator < 0) clock.accumulator = 0;
    // Guard against float dust when the same total time is batched differently.
    if (clock.accumulator >= fixedDt) clock.accumulator -= Math.floor(clock.accumulator / fixedDt) * fixedDt;
  }
  return ticks;
}

/** Record one measured step duration in milliseconds into the rolling mean over the last 60 steps kept on the clock. */
export function recordStepTime(clock, milliseconds) {
  clock.steps += 1;
  const n = Math.min(clock.steps, 60);
  clock.stepMsMean = clock.stepMsMean + (milliseconds - clock.stepMsMean) / n;
  return clock.stepMsMean;
}

/** Record one rendered frame: elapsedSeconds updates the frame-rate estimate as an exponential smoothing toward 1 over elapsed. */
export function recordFrameRate(clock, elapsedSeconds) {
  if (!(elapsedSeconds > 0)) return clock.fps;
  const fps = 1 / elapsedSeconds;
  clock.fps = clock.fps === 0 ? fps : clock.fps * 0.9 + fps * 0.1;
  clock.frames += 1;
  return clock.fps;
}
