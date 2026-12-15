# Report A: soft-body/watch-the-soft-body-hang-and-swing

## Steps and results
- Step: Opened http://127.0.0.1:8911/ on a fresh load and took screenshots.
  Result: fail
  Actual: The scene started at once (tick counter advancing, initially in the hundreds and rising). On the right side there is a small closed loop of purple dots joined by lines (about 8 points, with internal triangulation), but it floats detached in mid-air around (788, 387), below a separate vertical chain of dots at the top-right. No line or support visibly holds it from its top point.
- Step: Watched the scene over time (screenshots at ticks ~526, 885, 1182, 1534, 1942 paused, and 3198 after resuming).
  Result: fail
  Actual: The loop's position and shape were pixel-identical across all screenshots and it did not fall, sway, or deform. The tick counter advanced normally while running, so this was not a frozen page.
- Step: Clicked Reset and re-observed; also clicked Pause/Play.
  Result: pass
  Actual: Reset restored the same opening scene and the tick restarted. Pause froze the tick at 1942 across repeated reads and changed its label to Play; Play resumed the run.

## Bugs
### Soft-body loop floats detached and does not hang or sway
- Steps: Load the playground fresh, then take repeated screenshots over several seconds while the tick counter advances (observed ticks 526 to 3198).
- Expected: Per the story, on the right side a soft body hangs as a closed loop of dots joined by lines, held from its top point and swaying in the breeze.
- Actual: A closed dot-and-line loop is present on the right side, but it hangs from nothing — it sits detached in mid-air with a gap below the separate vertical chain — and it neither sways nor moves at all while ticks advance. It reads as suspended/floating rather than hanging from its top point.

## Improvements
- The opening scene contains much more than the story describes (two cloth patches top-left/centre, a vertical chain top-right, and white balls along the floor), which makes the small loop on the right easy to miss. Making the hanging loop larger or more prominent would match the story's focus.

## What works well
- The scene starts immediately on a fresh load with no interaction needed, and the tick advances steadily.
- The loop is indeed a closed ring of dots joined by lines.
- Pause/Play and Reset controls behave as labelled.
