# Shared design: pair `plan-b-B3+plan-e-coding-done`

Plans: `plan-b` (leading, held phase B3) and `plan-e` (overlapping landed work in `check.mjs`).
Both branches keep their own code; the release merge combines them by this design.

## Target shape of shared code

1. **`check.mjs` after the release merge** is one flat script holding the union of both branches'
   check blocks in this order: the existing opening checks (ids, determinism, circle mass and floor
   settle, grab pull, recorded events), plan-b's B2 polygon/hash/SAT blocks, plan-e's landed
   clock-batching and cap, rolling step mean and accessible-control-name blocks, then plan-b's B3
   materials/solver, stack/sleep and held-body-collision blocks, then the single
   `console.log("ok");`. Every block from both branches stays; none is dropped or weakened. The
   script adds zero new functions beyond the existing `snapshot`. Names stay distinct across the
   blocks (`snapshot`, `square`, `readAttributes`, `CONTACT_TOLERANCE`); if a new B3 block collides
   with a top-level `const` name landed by plan-e (for example `first`, `second`, `grabbed`, `body`,
   `pinned`, `single`, `batched`), rename inside the new B3 block only and never alter plan-e's
   landed assertions.
2. **Header line 1 after merge:**
   `// Headless deterministic check for the opening world state, ids, outlines, the grab pull, recorded events, polygon bodies, spatial hash pairs, SAT contacts, materials, the impulse solver, stacks, sleep, held-body collision, the fixed-tick clock, step timing and accessible control names.`
3. **Top imports after merge** (union without duplicates, and without the side-effect
   `./js/cloth.js` import because cloth loads through `js/world.js`):
   `import { readFileSync } from "node:fs";`
   `import { createRng } from "./js/rng.js";`
   `import { createWorld, stepWorld, FIXED_DT, SEED } from "./js/world.js";`
   `import { advanceClock, recordStepMs, MAX_CATCHUP_TICKS } from "./js/clock.js";`
   `import { bodyOutline, bodyBounds, makeFallingCircle, makePolygon, MATERIALS } from "./js/bodies.js";`
   `import { candidatePairs, CELL_SIZE } from "./js/spatialHash.js";`
   `import { contactBetween } from "./js/sat.js";`
   `import { recordEvent, applyEvent } from "./js/events.js";`
4. **Plan-b's B3r** is B3 re-scoped to this design: it makes its own `check.mjs` additions on
   plan-b's branch against B2's landed `check.mjs` and does not edit plan-e's blocks (they are not
   on plan-b's branch); the union, header and import merge with plan-e is owned by the release
   merge by rules 1-3. Plan-b leaves `js/world.js` and `js/vec2.js` unchanged.
5. **Plan-e has no remaining phase touching `check.mjs`**: E5 (stylesheet presentation) and E3
   (README and browser load check) do not edit it, and plan-e's landed `check.mjs` work stays
   frozen on its branch. Plan-e writes no resolution phase file. All other touched files are
   disjoint: plan-b owns `js/bodies.js`, `js/solver.js`, `js/spatialHash.js`, `js/sat.js` and
   `docs/bodies.md`; plan-e owns `index.html`, `style.css`, `js/app.js`, `js/main.js` and
   `js/clock.js`.
6. **Resolution phases:** plan-b writes `B3r` (the held phase B3 re-scoped); plan-e writes none.
   At the release merge the textual conflicts in `check.mjs` resolve by rules 1-4.
