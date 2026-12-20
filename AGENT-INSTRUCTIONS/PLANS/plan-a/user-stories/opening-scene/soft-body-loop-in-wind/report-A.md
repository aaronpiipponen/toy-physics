# Report A: opening-scene/soft-body-loop-in-wind

## Steps and results
- Step: Open `http://127.0.0.1:8911/` in a fresh browser.
  Result: pass (page opens on the physics scene)
  Actual: The dark canvas, counter readout (`tick 512  bodies 3  particles 95  constraints 146`) and `Pause` / `Reset` buttons are present. The readout ticks forward and the scene is already built.
- Step: Click `Pause`, then `Reset` to inspect the initial scene at tick 0.
  Result: pass
  Actual: The readout shows `tick 0`. A small closed ring of particles is anchored at its top point around (102, 330), with a separate straight vertical particle line at x≈256 and three white circles. `Pause` holds the tick and changes to `Play`; `Reset` returns the scene to tick 0.
- Step: Click `Play` from tick 0, then observe the ring once the scene has advanced (ticks ~458 through ~1508).
  Result: fail
  Actual: The ring no longer appears as a hanging loop. It has folded into a short, nearly straight diagonal segment from the anchor at about (102, 330) down to about (125, 398), with its two sides overlapping so it reads as a single line. It stays in that shape through tick 1508.
- Step: Compare frames after settling (ticks 304, 456, 512, 928 and 1508) while the scene is running.
  Result: fail
  Actual: The ring does not swing. Its visible pose is unchanged across those frames, and the rest of the scene is also visually static once settled. Wind produces only a one-time lean to the right (the ring's bottom is about 23 px right of its anchor, the hanging line leans about 35 px right, and the two cloth patches are sheared right), not continuing motion.

## Bugs
### Ring collapses into a thin line instead of hanging visibly as a flexible loop
- Steps: Open the page, pause, click `Reset` to reach tick 0, then click `Play` and let it run to around tick 458.
- Expected: The closed ring remains legible as a flexible loop hanging below its top anchor.
- Actual: The ring has collapsed into a narrow diagonal strand (anchor near (102, 330), bottom near (125, 398)) whose sides overlap; by tick 458 it is indistinguishable from a single line. It remains that way at tick 1508.

### Loop settles into a static pose and does not swing in the wind
- Steps: Open the page and watch the loop across ticks 304, 456, 512, 928 and 1508; or Reset, Play, and compare frames after the initial collapse.
- Expected: The loop held at its top point swings in the left-to-right wind.
- Actual: After the initial collapse the loop holds one fixed leaning pose with no visible oscillation. A fresh page is already in this settled pose at about tick 512, so a visitor opening the scene sees no swinging loop; only the tick readout advances.

## Improvements
- Opening the page already at about tick 512 means the initial motion has finished before a visitor sees the scene. Starting the loop in a readable hanging state and keeping a gentle, visible wind-driven motion would make the opening scene show its intended subject immediately.
- The three white circles settle partly clipped by the bottom edge of the 720 px viewport at the end of their fall; framing them slightly higher would keep the whole opening composition visible.

## What works well
- The page loads directly into a single canvas scene with live counters and only `Pause` and `Reset` in the control group.
- `Pause` changes to `Play` and stops the tick; `Reset` returns the simulation to tick 0.
- At tick 0 the ring is correctly closed and pinned at its top point, and the left-to-right wind is visibly reflected in the rightward lean of the cloths, hanging chain and anchored ring.
