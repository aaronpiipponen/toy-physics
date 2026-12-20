# Autonomous decisions

Routine decisions taken under the user's autonomous-mode instruction for the approved scope.

- E1 acceptance check passed as written: the phase adds `js/clock.js` (`MAX_CATCHUP_TICKS`, `advanceClock`, `recordStepMs`), wires step timing and frame rate through the starting frame loop and readout, extends `check.mjs` with batching independence, the catch-up cap and the rolling mean, and adds no timing assertions, no config, no durable state and no extra test functions. Its scope covers requirements items 37, 59 and 60. Spawn E1's implementer.
