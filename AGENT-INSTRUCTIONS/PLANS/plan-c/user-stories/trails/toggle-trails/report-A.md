# Report A: trails/toggle-trails

## Steps and results
- Step: Opened the playground at http://127.0.0.1:8912/ and viewed the running opening scene (3 falling bodies, pinned cloth).
  Result: pass
  Actual: Scene ran; HUD showed tick/bodies/particles/constraints. The Toggles group contains a "Trails" button.
- Step: Clicked the Trails toggle to turn trails on, then Reset and let the scene run; took screenshots at several later ticks (e.g. tick 451, 522, 667, 1897, 2894, 4558).
  Result: fail
  Actual: No trail paths, streaks, or ghost-history marks were visible behind any body or cloth particle in any screenshot, whether the bodies had just fallen, the cloth had sagged after pin erasure, hung from a single remaining pin, or newly added bodies had dropped onto the cloth and floor.
- Step: Clicked the Trails toggle again to turn trails off and re-ran/reset the scene, taking further screenshots.
  Result: fail
  Actual: The view was indistinguishable from the trails-on state: no trails appeared or disappeared, and the Trails button showed no visual change of state (same styling) in either condition.
- Step: Repeated the on/off cycle with Pause + Reset so a fresh fall started from tick 0 with trails toggled on, then Play and screenshot.
  Result: fail
  Actual: Bodies were found settled on the floor with no trails above them (e.g. tick 667 after a fresh Play). The interval between tool actions spans roughly 300–1400 ticks while a fall from the opening height completes well within that, so a screenshot exactly mid-fall was not obtained; however, no residual/fading trail was ever visible after motion in any capture either.

## Bugs
### Trails toggle produces no visible trails
- Steps: Click Trails in the Toggles group (turning it on), then Reset/Play so bodies fall and cloth moves; screenshot the canvas. Then click Trails again (off) and repeat.
- Expected: With trails on, short paths/ghost marks are drawn behind moving bodies and cloth particles; clicking Trails again removes them.
- Actual: No trails are drawn in the on state in any observed run (falling bodies, sagging/swinging/folding cloth, newly added bodies). The on and off states look identical, and there is no way from the UI to confirm which state the toggle is in.

## Improvements
- Show a clear pressed/active state on toggle buttons (Trails, Collision shapes, Stats) so the current state is visible; at present the Trails button looks the same on and off, which also makes it impossible to tell whether Reset preserves or resets the toggle.
- If trails are implemented with only a very short history, make them longer-lived/fading and more visible (e.g. dotted ghost positions), since even immediately after motion stops no trace remained in any screenshot.

## What works well
- The Trails button is present in the Toggles group and responds to clicks without errors.
- Pause/Play and Reset work reliably for restarting the falling scene from tick 0, which made repeated toggle trials possible.
- Note on evidence: this is an A-version judgement run and the browser tool latency (hundreds of ticks between actions) repeatedly missed the brief mid-fall instant; the failure above is recorded because trails were absent in every capture taken across many on/off trials and motion types, including captures shortly after large movements (cloth sagging into a new shape, bodies landing), where a fading trail would still be expected to show.
