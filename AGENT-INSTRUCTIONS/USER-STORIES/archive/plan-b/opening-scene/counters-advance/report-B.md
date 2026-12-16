# Report B: opening-scene/counters-advance

## Steps and results
- Step: 1. Open playground at desktop width (1280x720) and read the four counters before touching anything.
  Result: pass
  Actual: All four readouts present and readable at top: tick 486, bodies 3, particles 60, constraints 104.

- Step: 2. Watch counters for a few seconds while circles fall.
  Result: pass
  Actual: Tick increased monotonically across reads: 486 → 698 → 816 → 1000. No freeze or backwards movement observed.

- Step: 3. Compare bodies counter with circles visible on stage.
  Result: pass
  Actual: Bodies = 3 throughout, matching the 3 white circles visible on stage. Number did not change on its own.

- Step: 4. Read particles and constraints, watch for a few more seconds.
  Result: pass
  Actual: Particles 60 and constraints 104 shown alongside others on every read; both stayed exactly steady, never blanking, spinning or jumping.

- Step: 5. Wait until circles come to rest on floor, keep watching.
  Result: pass
  Actual: Circles resting on floor (unchanged positions between screenshots at tick 698 and tick 1000, plus cloth patch hanging). Tick still advanced (698 → 816 → 1000) while bodies/particles/constraints stayed 3/60/104.

## What works well
- Tick counter advances continuously and monotonically, including after bodies come to rest.
- Bodies counter (3) accurately matches visible circles and remains stable.
- Particles (60) and constraints (104) remain steady and believable throughout playback.
- All four counters stay readable at top of page in desktop-width window.
