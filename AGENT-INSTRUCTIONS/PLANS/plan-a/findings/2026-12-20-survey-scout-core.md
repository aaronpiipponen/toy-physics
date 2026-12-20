# Closing survey scout return - particle core (2026-12-20)

Assigned area: particle core, cloth/soft-body/rope makers, constraints, tearing, pinning, wind and step loop at head 900448c.

## Answer

No confirmed defects in the assigned area: the particle core, cloth/soft-body/rope makers, constraint solve, tearing, pinning, wind and step loop match the A1, A2 and A3 frozen contracts and requirements 1 to 12 and 14. Step order, single pin/constraint paths, seeded rng use, relative assets, fixed ticks, `world.grab` read-only status and absence of fluid/self-collision all hold. The remaining findings are behavioral edges inherited from the frozen seam, check-coverage gaps, and out-of-scope issues. The scout did not run `check.mjs` or a browser, so runtime pass status is unverified.

## Observations (in-scope, non-defect)

1. **Grabbed pinned particle moves.** `pullGrab` moves a particle target without checking `pinned` (`js/world.js:111-114`), so a particle pinned while still the `world.grab` target moves every substep, against "A pinned particle stays at its position across a step" (`A3:7`) and requirement 9. Pre-existing starting-tree `pullGrab` kept unchanged per the seam (`full-plan.md:35`), and no live tool sets `world.grab` in this plan, so it is latent for the interaction plan rather than a plan-a regression. No check covers pin-while-grabbed.
2. **Unpin resumes stale velocity.** `pinParticle`/`unpinParticle` only flip the flag (`js/cloth.js:92-99`); `integrateParticles` skips pinned particles (`js/world.js:81`) without updating `previous`, so after unpinning the verlet step sees the pre-pin `position - previous` displacement and resumes that velocity in one jump. Requirements/frozen contracts do not specify velocity on unpin, and the seam is inherited, so this is an undescribed behavior rather than a contract breach.
3. **Requirement 12 partial seeding.** Only the opening soft body and rope draw from `world.rng` (`js/world.js:63,65`); both cloth patches and the three falling circles use fixed coordinates (`js/world.js:61-68`). This matches the frozen A2 contract exactly (`A2:8`), but requirement 12 says "particles and bodies at positions from the world seed".
4. **Check coverage gaps** (behavior exists in source, just unasserted): per-kind damping override (`js/world.js:84`) is not tested (only gravityY override, `check.mjs:236-249`); `makeRope` `pinnedEnd` (`js/cloth.js:78`) is untested; tearing with both endpoints pinned (`js/cloth.js:104-108`) is untested; missing-target-id throw (`js/events.js:34`) is untested; and the 600-tick loop (`check.mjs:53-58`) checks `<=2 px` over remaining constraints without asserting cloth constraints were not silently torn out (no `first.constraints.length === 209` assertion; soft/rope presence at `check.mjs:69-81` does catch those kinds).
5. **Minor doc/test nuance.** `check.mjs` adds two module-level helper functions (`hasConstraintIn` `check.mjs:64`, `windDeltas` `check.mjs:196`) beside the existing `snapshot`; these are helpers, not test functions, consistent with "no test functions".

## Out-of-scope observations

- `js/bodies.js:38` `stepFallingBodies` integrates every body and never checks `body.sleeping`, so the sleep flag currently does nothing for falling circles. Relevant to requirement 25 (rigid-body plan).
- `js/main.js:9-13` sizes the canvas backing store to CSS pixels without `devicePixelRatio`; requirement 41 (polish/interaction plan).

## Evidence

- `js/world.js:7,10` `FIXED_DT = 1/120`, `SUBSTEPS = 2`; `js/world.js:156-167` step order is integrateParticles, pullGrab, stepFallingBodies, solveClothConstraints(constraintIterations), collideParticles, collideBodies, tick++, matching `A1:6`.
- `js/world.js:43-50` settings carry `gravityY:900`, `damping:0.99`, `constraintIterations:3`, `kinds:{}`, `wind:{direction:0,strength:60}`, `stretchLimit:1.5`, matching requirements 2, 3, 4, 8, 10 and `A1:5`, `A2:7`, `A3:6`.
- `js/world.js:78-91` wind `cos/sin * strength * dt²` added alongside gravity; pinned skipped; `override?.gravityY ?? world.settings.gravityY` and damping `??` preserve zero overrides, matching requirements 3, 4, 10, `A1:6`, `A2:7`.
- `js/world.js:60-69` opening order: two patches 10x6@(120,60) and 8x6@(120,260) spacing 28, soft body x/y from `rng.next()` x4 in contract order, topmost pinned via `pinParticle`, rope count 8 spacing 20 pinnedStart true, three circles; counts 60+48+8+8=124 particles, 104+82+16+7=209 constraints, matching `A1:8`, `A2:8`, `A3:6`.
- `js/cloth.js:11-17,40-66,69-89,92-99,102-133` makers stamp `world.nextId++`, kind, matching `previous`, pins as contracted; solve tears `distance > rest*settings.stretchLimit` before iterations on every constraint, both-pinned skipped only during solve, correction splits by pinned/free endpoints, matching requirements 5, 6, 7, 8, 9 and `A1:7`, `A2:5,6`, `A3:5,7`.
- `js/events.js:11-35` `recordEvent` stamps current tick, appends, applies; `pin`/`unpin` call `pinParticle`/`unpinParticle`; unknown type and missing id throw, matching requirement 9 and `A3:7`.
- `js/world.js:100-115` `pullGrab` only reads `world.grab`; grep `grab\s*=` finds only `js/world.js:101` read; grep `.pinned\s*=` finds only `js/cloth.js:93,98`, so no second pin path and grab never written.
- `js/world.js:118-133` `collideParticles` clamps floor and side walls for unpinned particles, matching requirement 11.
- `js/rng.js:2-12` seeded generator; grep `Math.random|crypto` in `js/`, `check.mjs` returns nothing; only opening state calls `rng.next()`.
- `index.html:7,29` relative `./style.css`, `./js/main.js`; grep for `http|cdn` in `js/`, `check.mjs`, `index.html`, `style.css` finds only local `127.0.0.1` print in `serve.py:18`; no package.json, no fluid/self-collision matches.
- `check.mjs:60-87` verifies soft body 8 particles/ring+brace constraints/one pin, rope 8/chain/start pin; `check.mjs:91-127` drape settles (<0.01 px/tick, constraints within 0.2 px, 67 constraints, pinned corner fixed, lowest y>300), matching requirement 14 and `A3:8`; `check.mjs:129-184` tearing 22->15 with 7 removed across rope/patch/soft and unstretched kept, matching `A3:8`.
- `docs/cloth.md:1-47` matches source for particles, step order, overrides, tearing, makers, wind, pinning, opening counts (3/124/209), headless checks; grep for style-guide banned tokens/dashes/semicolons returns no hits; `js/render.js` diff is a one-line comment only (`js/render.js:4`), drawing unchanged, matching `A3:9,11`.

## Unknowns

- Runtime result of `node check.mjs` and browser load (including whether the opening world still holds 209 constraints after 600 ticks at desktop width and the A3 phone-width claim of 199 constraints). Settled by running `node check.mjs` and the browser gate.
- Whether the interaction plan intends `pullGrab` to pin-check grabbed particles or to forbid grabbing pinned ones; that plan owns the grab tool wiring.
