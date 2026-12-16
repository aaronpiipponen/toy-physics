# Report A: live-counters/check-the-live-readout

## Steps and results
- Step: Opened http://127.0.0.1:8912/ for the first time and read the Counters panel beside the animated scene (cloth patch and bodies on canvas).
  Result: pass
  Actual: Panel at top-left, under "Counters", lists tick, step (ms), fps, bodies, particles and constraints in light monospace text on a dark background. First screenshot showed tick 409, step 0.01 ms, 60 fps, bodies 3, particles 60, constraints 104 — consistent with the visible 3 round bodies and the cloth grid (60 particles / 104 constraints).
- Step: Watched the readout over time without touching controls and took a second screenshot.
  Result: pass
  Actual: Tick advanced from 409 to 631 between screenshots while step stayed ~0.01 ms, fps stayed 60, and body/particle/constraint counts stayed stable (3 / 60 / 104), showing the scene is actually advancing.
- Step: Clicked Pause, then read the text twice a few seconds apart.
  Result: pass
  Actual: Button changed to Play. Tick froze at 799 on both reads; bodies/particles/constraints unchanged. Fps continued at 59–60 (render rate), so the frozen tick is the trustworthy sign that simulation stopped.
- Step: Clicked Play to resume and screenshot again.
  Result: pass
  Actual: Button returned to Pause and tick had advanced to 1306, step 0.01 ms, 60 fps, with counts still 3 / 60 / 104.
- Step: Clicked Reset and read the counters.
  Result: pass
  Actual: Readout was running again (tick 434 by the time of the read, step 0.02 ms, 61 fps, bodies 3, particles 60, constraints 104), consistent with a reset to a fresh running scene rather than the previous ~1300+ tick.

## Improvements
- Step-time precision: "step" is shown to two decimal places and spent most of the session pinned at "0.01 ms" (occasionally "0.00 ms" in the text dump, "0.02 ms" right after Reset). At that resolution the timing figure looks almost static and flickers between 0.00/0.01; more significant figures or an averaged step time would read as more alive and trustworthy.
- While paused, step still displays the last 0.01 ms measurement. Grey­ing the step/fps figures (or marking the panel "paused") would make clear those are stale values, since only tick visibly freezes.
- The panel heading "Simulation" is partly obscured by the Pause/Play button's focus outline in screenshots (shown as "…ulation"); ensuring buttons do not overlap the heading in the focused state would keep the panel fully readable at a glance.

## What works well
- Counters are readable at a glance: short labels, plain numbers, high contrast, grouped in one panel above the controls.
- Tick clearly and monotonically advances while running and freezes exactly when paused, then resumes advancing — the readout behaves as it should while the simulation runs.
- Structural counts (bodies 3, particles 60, constraints 104) stay stable and match the visible scene, which makes the readout feel trustworthy rather than decorative.
- Fps stays in a plausible 59–61 range and step time stays near 0.01 ms, consistent with a light scene running smoothly.
