# Report B: opening-scene/view-soft-body-swing

## Steps and results
- Step: Open the physics playground page at http://127.0.0.1:8912/.
  Result: pass
  Actual: The page loaded at "Physics playground". The HUD readout ("tick 490 bodies 3 particles 138 constraints 225") and the Pause and Reset buttons sit in a bar at the top, with the large dark canvas below. The tick counter increased on every observation (490 -> 1024 -> 2082 -> 2337 -> 3575), so the scene is running.
- Step: Look at the lower-left part of the canvas, below the two cloth patches.
  Result: fail
  Actual: Below the two cloth patches there are two thin, nearly vertical chains of dots joined by short segments (roughly x 20-38, y 470-548 and x 91-108, y 490-565). Neither is drawn as a closed loop with an enclosed interior; there is no visible soft-body ring or loop shape anywhere in that area, only the two chain-like strokes (one presumably the rope chain, the other either the loop collapsed to a line or the loop is not drawn at all).
- Step: Watch the loop for about ten seconds without touching the controls.
  Result: fail
  Actual: Over roughly fifty seconds of watching without touching any control (tick 490 to tick 3575), the two lower-left chains did not sway, rock, stretch or move at all. Their dot and segment positions stayed identical across every screenshot, so there is no visible wind-driven swing.
- Step: Watch its held top point and its outline while it moves.
  Result: fail
  Actual: There is no visible closed loop outline to track, and nothing moves. The top dot of each chain stays fixed, but the object never presents a connected closed loop, never changes shape, and never swings.

## Bugs
### Soft-body loop is missing as a loop and never swings
- Steps: Open http://127.0.0.1:8912/ and look at the lower-left of the canvas below the two cloth patches; watch for ~30-50 s.
- Expected: A soft-body loop drawn as a closed loop of dots joined by short line segments, hanging from its held top point and visibly swaying/rocking in the wind while staying one connected closed loop.
- Actual: Only two thin, straight-ish chain-like strokes of dots are visible in that area (the rope chain and a second chain-shaped object). No closed-loop shape with an interior is rendered, and both strokes stay completely motionless across ticks 490 to 3575. The loop either collapses to a line or is not drawn, and there is no wind swing at all.

## Improvements
- Make the soft-body loop's closed-loop topology visually unambiguous at rest and while swinging (an enclosed ring, not a collapsed line), and ensure the wind visibly rocks it as the story describes.

## What works well
- The page loads cleanly with the top bar (counters, Pause, Reset) and dark canvas below.
- The fixed-step scene is already running on load, and the two cloth patches render and settle as expected.
