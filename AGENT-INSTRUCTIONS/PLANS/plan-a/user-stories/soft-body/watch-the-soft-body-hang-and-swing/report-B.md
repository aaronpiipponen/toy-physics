# Report B: soft-body/watch-the-soft-body-hang-and-swing

## Steps and results
- Step: 1. Open the physics playground at http://127.0.0.1:8911/ and let the opening scene run for a few seconds.
  Result: pass
  Actual: Page loads as "Physics playground" with the scene running on its own. The HUD tick counter advances steadily (observed e.g. tick 632 then 966, and after Reset tick 478 then 854/866/882) with Pause/Reset controls present; no interaction is needed for it to animate/run.
- Step: 2. Find the soft body on the right side of the scene, above the floor; check it is a single closed loop of dots joined by lines, with cross-links, hanging from one fixed point at its top, separate from the two cloth patches and the rope.
  Result: pass
  Actual: On the right side, above the floor and well below/right of the two cloth patches (left and centre) and the diagonal rope (top-right), there is one small closed polygonal loop of purple dots joined by lines, with many cross-links across its interior. Its position is unchanged over hundreds of ticks (it neither falls to the floor nor drifts), consistent with its top dot being a fixed hang point. It is clearly separate from the cloths and the rope.
- Step: 3. Watch it for several seconds as the breeze pushes sideways; expect it to sway and lean sideways from its fixed top point, stretching and settling like something soft, drifting back and forth instead of staying rigid or hanging straight down in a perfect circle.
  Result: fail
  Actual: Across successive screenshots spanning hundreds of ticks (e.g. ticks 632→966 on load, and 478→882 after Reset), the loop is pixel-identical in position and shape: a near-perfect small circle. No sideways sway, lean, stretching, settling or back-and-forth drift is visible at any observed point, even though the cloths and rope sit at a static lean. It behaves rigidly and hangs in a perfect circle, exactly what the step says it should not do. (Note: screenshot tool latency means the first captured frame after load/Reset was already at tick ~478–632, so a very early transient before then could not be captured; but for the whole observed watching period of several seconds there is no soft-body motion at all.)
- Step: 4. Keep watching until the swinging calms; expect the loop still closed, hanging from the same fixed top point, still joined into one piece above the floor, not dropped, broken apart, or drifted away.
  Result: pass
  Actual: After extended watching (ticks into the 800s–900s, including after a Reset and re-watch), the loop remains a single closed, intact, cross-linked piece in the same place above the floor, hanging from the same top point. It has not dropped, broken apart, or drifted across the scene.

## Bugs
### Soft-body loop stays rigid and motionless in a perfect circle instead of swaying/stretching in the breeze
- Steps: Open http://127.0.0.1:8911/, locate the small closed loop on the right side, and take repeated screenshots over several seconds (ticks advancing by hundreds), including after clicking Reset and re-watching.
- Expected: The loop sways and leans sideways from its fixed top point, stretching and settling like something soft, and drifts back and forth instead of staying rigid or hanging straight down in a perfect circle.
- Actual: The loop never visibly moves or deforms in any observed frame; it holds a near-perfect circular shape with its full cross-link web unchanged. The dense cross-linking appears to make it effectively rigid, and any breeze effect on it is imperceptible at its rendered size.

## Improvements
- Make the soft-body loop visibly soft: enlarge it and/or reduce the number/stiffness of cross-links so gravity and the sideways breeze produce visible lean, stretch and oscillation from the fixed top point, rather than a rigid wheel-like circle.
- Make the breeze on this body time-varying (or stronger) so the sway is a back-and-forth drift a viewer can actually see, as the story describes.
- Make the fixed top point visually distinct (as the rope's anchor dot is) so a viewer can confirm the loop is hanging from one fixed point and see the rest swing about it.

## What works well
- The opening scene loads and runs on its own, with the tick counter advancing.
- The soft body is a single closed loop with cross-links, clearly separate from the two cloth patches and the rope, and above the floor.
- It stays intact, closed, and in place hanging from its top point over time and across a Reset — it does not drop, break apart, or drift away.
