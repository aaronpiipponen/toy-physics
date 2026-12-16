# Report B: opening-scene/rope-swings-from-pinned-end

## Steps and results
- Step: Open the Physics playground and let the opening scene start playing.
  Result: pass
  Actual: Canvas shows two cloth grids, a short vertical chain between them near the top centre, and circles at the bottom. The counter readout across the top advances (e.g. tick 408 → 574 → 766 → 1004, with bodies 3, particles 118, constraints 188), so the simulation is running.
- Step: Find the rope near the top centre: a short chain of dots joined by lines, separate from the cloth patches, with one end held in place near the top while the rest hangs from it.
  Result: pass
  Actual: The chain between the two cloth patches is a vertical sequence of dots joined by lines. Its top dot stays fixed in every screenshot while the chain hangs below it as one joined piece.
- Step: Watch the rope for several seconds; expect the free end to swing back and forth and drift with the wind while the held end stays put and the chain stays joined.
  Result: fail
  Actual: Over repeated screenshots spanning tick 408 to tick 1004, and again after pressing Reset (tick 530, 822, 836, 847), the rope is pixel-for-pixel unchanged: the free bottom end does not visibly swing, drift, or change position at all. The held end does stay put and the chain does stay joined, but no swinging or wind drift is observable.

## Bugs
### Free end of the rope does not swing or drift with the wind
- Steps: Open http://127.0.0.1:8912/, locate the vertical chain between the cloth patches, and watch it across several seconds (ticks 408–1004). Repeat after Reset.
- Expected: The free end swings back and forth and drifts with the wind while the pinned top end stays put.
- Actual: The chain hangs motionless at a fixed slight tilt; the free end's position is identical in every screenshot. No swing or wind drift is visible.

## Improvements
- Give the opening rope a visible initial swing or a wind force strong enough to move it, so its motion is apparent within a few seconds of opening the scene.

## What works well
- The opening scene starts playing immediately, with the counter readout advancing across the top.
- The rope is clearly separate from the cloth patches, its top end stays held in place, and the chain remains joined as one piece throughout.
