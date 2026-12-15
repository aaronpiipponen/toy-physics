# Shared design: plan-e-coding-done + plan-a-coding-done

Overlap: both plans change the single sequential `check.mjs` script. The
blocks are independent; no assertion depends on another plan's block.

## Target shape of the merged `check.mjs`

- Imports: union of both branches' imports, no duplicates.
  - plan-a (current): `createRng` from `./js/rng.js`; `{createWorld, stepWorld, SEED}` from `./js/world.js`; side-effect imports `./js/cloth.js` and `./js/bodies.js`. A1/A2 add no new imports.
  - plan-e adds: the `js/clock.js` imports (`advanceClock`, `MAX_CATCHUP_TICKS`, `recordStepMs`) and `readFileSync` from `node:fs`.
- Body: all assertion blocks from both plans preserved, each keeping its
  own internal order and dependencies:
  - Shared opening: snapshot helper, rng check, tick-zero capture, 600-tick
    determinism loop and replay equality.
  - plan-a blocks: kind-counts and closed-loop assertions (A2, immediately
    after the replay loop, reading `first`); pinned-particle block;
    all-constraints-within-rest block; zero-gravity override block (builds
    its own world; A2 sets `settings.windX = 0` before its step).
  - plan-e blocks: clock batching-independence, catch-up cap, and rolling
    mean assertions; `readFileSync` accessible-name block.
  - Independent blocks from the two plans may sit in either relative order;
    plan-e blocks need only be after the imports.
- Exactly one final `console.log("ok")` at the very end of the merged script.

## What each plan changes on its own branch

- plan-e resolution phase (`E4r`): in `check.mjs`, add a short comment
  declaring its clock and accessible-name blocks independent and
  merge-ready, naming their boundaries. No assertion deleted, moved
  relative to its dependencies, or altered; no plan-a code imported.
- plan-a resolution phase (`A2r`): in `check.mjs`, add the equivalent short
  comment declaring its blocks independent and merge-ready, keeping exactly
  one final `console.log("ok")`. No assertion deleted or moved relative to
  its dependencies; no plan-e code imported (no `js/clock.js`, no `node:fs`).
- A2's own edits (kind counts, closed-loop, `windX = 0`) stay inside
  plan-a's block region and survive the merge as-is.

## Release merge

Union the imports, keep every block from both plans, keep one final
`console.log("ok")`. Textual conflict in the tail/imports is resolved by
this design, not by dropping either plan's assertions.

Resolution phases finish on their own branches; neither needs the other
plan's landed code.
