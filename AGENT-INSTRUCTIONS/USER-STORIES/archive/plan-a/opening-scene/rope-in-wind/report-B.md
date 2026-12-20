# Report B: opening-scene/rope-in-wind

## Steps and results
- Step: Opened http://127.0.0.1:8911/ and let the scene appear and run.
  Result: pass
  Actual: The page loaded with a dark canvas showing a live scene (the tick counter advanced, e.g. 423 -> 1183 -> 1675, bodies 3, particles 95, constraints 146) and Pause/Reset buttons above the canvas.

- Step: Located the rope: a chain of small dots joined by line segments, upright, top dot held in place, lower end free, below the cloth patches and to the right of the other chain-like object.
  Result: pass
  Actual: Two similar dot-and-line chains are visible below the cloth patches: a short one at roughly x=104-125, y=331-397 and a longer one at roughly x=255-291, y=330-438. The longer right-hand chain matches the description: its top dot stays fixed at about (255,330) and the rest of the chain hangs below it. (Ambiguity: there are two nearly identical chains and no clearly visible "soft-body loop", so the story's location cue does not unambiguously identify one object.)

- Step: Watched the rope for a few seconds (multiple screenshot bursts spanning ticks 423 to 2655, including reset and burst captures 0.15-0.25 s apart at ticks 2571-2655 and 594-625).
  Result: fail
  Actual: The rope sits essentially motionless at a fixed tilted-right equilibrium (top at ~(255,330), bottom at ~(291,438); the bottom shifted only ~2 px shortly after start and then remained static). No back-and-forth pendulum swing, no change of direction over several seconds, and no visible motion of the free bottom end (or of the other short chain, which was also static).

- Step: Checked that the rope stays whole.
  Result: pass
  Actual: All dots stayed joined by line segments along the whole chain; the top dot stayed pinned; the rope stayed in the upper area of the canvas (below the cloth patches, well above the floor) and never fell or left the canvas.

## Bugs
### Rope hangs static and does not swing in the wind
- Steps: Open http://127.0.0.1:8911/, let the scene run, and watch the chain of dots below the cloth patches (top dot at ~(255,330), free bottom at ~(291,438)) over several seconds; also sample rapidly (e.g. ticks 594-625 and 2571-2655).
- Expected: The chain hangs from its held top end and its free lower end swings back and forth like a pendulum around the tilted-right resting line, changing direction over several seconds, with the bottom end moving the most.
- Actual: The chain is tilted to the right under the wind but remains essentially frozen at that angle across thousands of ticks; the bottom end moves at most ~2 px and never changes direction or shows a visible pendulum swing.

## Improvements
- The scene shows two nearly identical dot-and-line chains (short at x~104-125 and long at x~255-291) and no clearly recognisable "soft-body loop"; the story's location cue ("to the right of the soft-body loop") is hard to match. Distinguish the rope visually or make the referenced loop identifiable.

## What works well
- The playground page loads quickly with a dark canvas, a live fixed-step scene, counters, and working Pause/Reset buttons.
- The rope is drawn as a chain of dots and links with its top dot held fixed, stays intact throughout, hangs below the cloth patches, and is tilted to the right as expected under the wind; it never falls to the floor or leaves the canvas.
