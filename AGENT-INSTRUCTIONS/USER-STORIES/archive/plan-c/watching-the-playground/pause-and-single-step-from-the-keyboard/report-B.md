# Report B: watching-the-playground/pause-and-single-step-from-the-keyboard

## Steps and results
- Step: 1. Opened the playground, clicked once in empty playground space (Drag tool selected, nothing grabbed or added) and noted `tick`.
  Result: pass
  Actual: `tick` was advancing on its own (e.g. 787 on first screenshot, then 1318 after Reset and an empty-space click at 640,400; header showed Pause, bodies 3 / particles 60 / constraints 104).
- Step: 2. Pressed `P`.
  Result: pass
  Actual: Header button changed from **Pause** to **Play** and the simulation froze.
- Step: 3. Waited and read `tick` several times while paused.
  Result: pass
  Actual: `tick` stayed at 1534 across repeated screenshots, with no scene movement.
- Step: 4. Pressed `S` once while paused.
  Result: pass
  Actual: `tick` advanced by exactly one, 1534 → 1535, header still read **Play**, and the scene was still again afterwards.
- Step: 5. Waited, confirmed `tick` had not drifted (still 1535), then pressed `S` once more.
  Result: pass
  Actual: `tick` advanced by exactly one again, 1535 → 1536, with no drift between presses.
- Step: 6. Pressed `P` again to resume.
  Result: pass
  Actual: Header button read **Pause** again and `tick` advanced continuously (1536 → 2040 by the next screenshot).

## What works well
- `P` toggles pause/resume and the header button label (Pause/Play) stays in sync with the state.
- While paused, `tick` is completely stable across repeated reads; it does not drift.
- Single-step `S` advances `tick` by exactly one per press (1534→1535, then 1535→1536) without resuming continuous running.
