# Report B: readout-and-playback/watch-the-counters-move

## Steps and results
- Step: 1. Look at the Counters group in the header (first screenshot after opening http://127.0.0.1:8911/).
  Result: fail
  Actual: The header top-left reads "tick 461 bodies 3 particles 138 constraints 225" — tick, bodies, particles and constraints are visible and readable with no clipping, mid-label wrapping or overlap. However no step counter (label or value in milliseconds) is visible anywhere in the header, so not all five expected counters are present.
- Step: 2. Note the tick value, then watch the scene for a few seconds.
  Result: pass
  Actual: Tick was 461 on the first screenshot and 733 on a screenshot taken a few seconds later, while the cloth/rope scene visibly animated (cloths swinging/draping differently between screenshots). After a fresh navigation the tick again advanced (430 in the screenshot after reload, continuing to run).
- Step: 3. Read the bodies, particles and constraints values.
  Result: pass
  Actual: bodies 3, particles 138, constraints 225 on both the first and second screenshots, steady while the scene itself did not change. Values are non-zero whole numbers matching the on-screen scene (3 white ball bodies at the bottom; two cloth patches plus two ropes made of particles/constraints).
- Step: 4. Read the step value, shown in milliseconds.
  Result: fail
  Actual: No step value is shown at all — there is no "step … ms" (or similar) text in the Counters group or elsewhere in the header on any screenshot (461, 733, and post-reload 430 ticks all show the same four counters only). There is therefore no readable decimal step-time number to judge as plausible.

## Bugs
### Step-time counter missing from the Counters group
- Steps: Open http://127.0.0.1:8911/, look at the top-left Counters group, wait a few seconds and look again (also after reloading the page).
- Expected: tick, step (in milliseconds, with a decimal fraction), bodies, particles and constraints counters are all visible and readable; the step value stays a plausible small step time while the scene runs.
- Actual: Only "tick N bodies 3 particles 138 constraints 225" is displayed. The step counter is entirely absent — not blank, clipped or overlapped, but missing — so the step-time readout required by steps 1 and 4 cannot be seen or verified.

## What works well
- Tick counter increases steadily while the scene animates (461 → 733 over a few seconds).
- Bodies (3), particles (138) and constraints (225) are non-zero whole numbers, remain steady while the scene is unchanged, and describe the visible opening scene.
- The visible counters are clearly readable in the header with no clipping, wrapping or overlap.
