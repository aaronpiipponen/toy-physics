# Report A: opening-scene/watch-soft-body-and-rope-swing

## Steps and results
- Step: Opened the base URL `http://127.0.0.1:8911/` and took screenshots and page text.
  Result: pass
  Actual: The canvas loads on the seeded scene. HUD reads `tick` advancing (489, 1019, 2303 across screenshots), `bodies 3 particles 134 constraints 221`. Two cloth grids, one closed loop (the soft body) at the lower centre, one chain-like strand (the rope) at the lower left, and three white circles are visible.
- Step: Paused (button toggled to "Play"), pressed Reset, and inspected the opening state.
  Result: pass
  Actual: At `tick 0` both the closed loop and the rope hang straight down from a single purple pinned top particle: the rope at x≈65 y≈510–566, the closed loop at x≈323 y≈523–563. The top particles stay at those positions in every later frame, so both items hang from their pinned tops.
- Step: Resumed playback and sampled the scene at ticks 455, 540, 620, 1019 and 2303.
  Result: pass
  Actual: By tick 455 both the closed loop and the rope have swung to the right of their pins (rope from top ≈(65,510) to bottom ≈(83,566); loop from pin ≈(323,523) to ≈(342,573)), and the two cloth grids have also leaned right. The lean is consistent with wind blowing to the right, and the pinned tops stayed fixed while the bodies below moved right.
- Step: Checked that each item keeps its shape while blown.
  Result: pass
  Actual: Across ticks 455–2303 the closed loop remains a closed, coherent loop attached to its top pin (narrowed/deformed somewhat by the wind, but not opened up or scattered), and the rope remains a continuous straight chain attached at its top end. No particles detach into a loose pile; constraint and particle counts stay constant (134/221).
- Step: Judged whether the motion reads as a soft body and a rope being blown rather than a static drawing or loose pile.
  Result: pass (with an observation)
  Actual: The tick-0 (vertical) versus tick-455+ (tilted right) difference, together with the cloths changing from flat rectangles to slanted parallelograms, shows the scene is animated and wind-blown. After the initial swing the loop and rope settle into an almost identical tilted pose across all later samples, so sustained motion looks more like a settled wind-blown equilibrium than continuous swinging. Note: browser screenshot cadence was about 500 ticks per capture, so frames between tick 0 and tick ~455 were not directly observed; the swing right is established by comparing the reset state with the first post-playback sample.

## Improvements
- After the initial deflection the loop and rope appear to hold a fixed tilted pose with no ongoing oscillation visible in the sampled frames; adding a visible gentle sway would make them read more clearly as swinging in the wind rather than settled at a static angle.

## What works well
- The closed-loop soft body and the particle-chain rope are clearly identifiable in the opening scene and both hang from single pinned top particles.
- Both swing to the right when the wind acts, stay attached at their pinned tops, and remain coherent (closed loop, unbroken chain) over thousands of ticks without collapsing into a pile.
