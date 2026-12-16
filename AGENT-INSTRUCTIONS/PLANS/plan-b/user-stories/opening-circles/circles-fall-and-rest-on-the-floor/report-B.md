# Report B: opening-circles/circles-fall-and-rest-on-the-floor

## Steps and results
- Step: 1. Open the playground in a fresh tab and take in the opening scene without clicking anything. Expected three distinct circles in the upper part, floor line at the bottom, header counters readable above the playground.
  Result: fail
  Actual: Header counters ("tick … bodies 3 particles 60 constraints 104") were readable and the floor line was visible at the bottom, with three distinct white circles present. However, in the earliest screenshot obtainable after navigation (tick 391) the circles were already at the bottom on the floor, not visibly in the upper part. Repeated reloads and Reset attempts likewise first captured the scene at tick 529+ with the circles already settled, so the upper opening position could not be directly observed with this browser tooling.

- Step: 2. Watch the scene for the first few seconds after opening it. Expected the circles to move downward as they fall, without hanging in the air, shooting upward, or disappearing.
  Result: fail
  Actual: No intermediate falling frame was captured: every first screenshot after navigation/Reset already showed the circles settled on the floor (earliest tick 391). Downward motion therefore could not be directly confirmed, although the circles were present, not disappeared, and were never seen above the floor or shooting upward. Tool latency between navigation and screenshot exceeded the fall duration.

- Step: 3. Keep watching as the circles reach the bottom. Expected each circle to meet the floor and come to rest sitting on the floor line, with none passing through/below it or hovering above it once settled.
  Result: pass
  Actual: All three circles (two larger flanking one smaller, left-to-right) sit directly on the white floor line at the bottom edge, touching it with no visible gap and no part below it, in every screenshot from tick 391 through tick 938.

- Step: 4. Take a screenshot, wait several seconds, and take a second screenshot. Expected settled circles in the same positions in both, with no bouncing, rolling away, sinking, or jittering.
  Result: pass
  Actual: Screenshots at tick 391 and tick 669 (about 278 ticks / several seconds apart) are pixel-identical for the circles: same x positions, same sizes, same contact with the floor line. Only the tick counter changed.

- Step: 5. Wait a few more seconds and look once more. Expected circles remaining at rest on the floor in the same places, scene otherwise unchanged.
  Result: pass
  Actual: Further screenshots at ticks 529, 837, 938 and 944 show the three circles in exactly the same positions resting on the floor line, with the cloth patch and counters otherwise unchanged.

## Bugs
### Opening fall completed before any first capture could show it
- Steps: Open http://127.0.0.1:8911/ in a fresh tab and screenshot without clicking; repeat after reload and after clicking Reset.
- Expected: Circles first visible in the upper part, then seen moving downward over the first few seconds.
- Actual: Earliest capturable frame (tick 391, and tick 529+ on repeats) already shows all circles settled on the floor; the initial upper positions and downward motion were never observable through the tester browser. This may be tester screenshot latency rather than a product defect, but it means steps 1–2 could not be verified as written.

## Improvements
- A slower initial fall (or a short settle delay) would make the opening drop observable and testable, but this is a minor observation; the end state is correct.

## What works well
- Three distinct circles come to rest exactly on the floor line — no pass-through, no hovering gap.
- Rest stability is excellent: identical circle positions across ticks 391–944 over many seconds, with no bouncing, rolling, sinking, or jitter.
- Header counters remain readable above the playground throughout.
