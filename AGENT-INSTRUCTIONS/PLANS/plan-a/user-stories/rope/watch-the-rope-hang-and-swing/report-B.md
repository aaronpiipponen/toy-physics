# Report B: rope/watch-the-rope-hang-and-swing

## Steps and results
- Step: 1. Open the physics playground at the configured address and let the opening scene run for a few seconds.
  Result: pass
  Actual: Page loaded at http://127.0.0.1:8911/ titled "Physics playground" with Pause/Reset controls. The counter advanced on its own (e.g. tick 824 -> 1295 -> 1661 across successive views without input) and the opening bodies fell to the floor, so the scene animates without interaction.
- Step: 2. Find the rope in the upper right area of the scene.
  Result: pass
  Actual: In the upper right there is one single chain of about 13 purple dots joined by short line segments hanging from a fixed top dot near the top of the scene. It is clearly distinct from the two rectangular dot-grids (cloth patches) on the left and the closed, triangulated loop (soft body) below it.
- Step: 3. Watch it for several seconds as the breeze pushes sideways.
  Result: fail
  Actual: The rope does lean slightly away from vertical (its free lower end sits down-right of the fixed top end), but in every observed frame it is essentially a straight diagonal line, not bent into a curve. Repeated screenshots spanning tick ~557 to tick 1661 (including after Pause+Reset+Play restarts, whose first frame lands at about tick 557) show the rope in the same position/shape — no sideways swinging of the free end was observed over several seconds.
- Step: 4. Keep watching until the swinging calms.
  Result: fail
  Actual: The second half holds: the rope remains one connected chain hanging from the same fixed top end at tick 1661 and after resets; it has not detached, scattered, or fallen to the floor. However it does not sway gently — successive screenshots (ticks 824, 1295, 1661, and 557-1228 after a restart) show it motionless in the same straight leaning pose, indistinguishable between frames.

## Bugs
### Rope shows no visible breeze swing or bend, then sits static
- Steps: Open http://127.0.0.1:8911/, let it run; note the upper-right rope at ticks ~824, ~1295 and ~1661. Then Pause, Reset (tick 0 shows the rope perfectly vertical), Play, and screenshot again (first frame ~tick 557) and later (~tick 1228).
- Expected: The free lower end swings sideways under the breeze, the chain bends into a curve leaning away from its fixed top end, and after calming it keeps swaying gently while staying one connected chain.
- Actual: After the opening transient the rope settles into a straight, slight diagonal lean and stays pixel-identical across all later screenshots: no curve, no sideways swing, and no gentle sway are visible. At tick 0 it is perfectly vertical; by the first post-Play frame (~tick 557) it is already in the static straight lean, so the described swinging/curving phase is at best over within the first ~9 seconds and is not observable as described.

## Improvements
- Make the breeze effect on the rope last longer and be more visible (a sustained gentle sideways oscillation with an obvious curve), so a viewer watching for several seconds after loading actually sees the swing the story describes instead of a static straight lean.

## What works well
- The rope is immediately identifiable in the upper right: a single chain of dots joined by short segments hanging from a fixed top end, visually distinct from the cloth grids and the closed soft body.
- It stays one connected chain from the same fixed top end indefinitely (through tick 1661 and across resets) — it never detaches, scatters into loose dots, or drops to the floor.
- The opening scene animates on its own (tick counter advances, bodies fall and settle) with no input required.
