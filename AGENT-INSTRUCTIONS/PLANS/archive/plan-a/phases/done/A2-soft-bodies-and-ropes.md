## Phase A2 - Soft bodies and ropes

**Status:** done.
**Depends on:** A1 (done, `phases/done/A1-cloth-patch-and-constraints-in-the-step-core.md`).

Frozen contract for later phases:

- Soft-body particles carry `kind: "soft"` from `makeSoftBody(world, center, radius, segments)` in `js/cloth.js`. Particle 0 sits at the top of the loop and carries `pinned: true`. Ring, chord and diameter constraints hold the loop, each with rest length from the endpoint positions of `distance` in `js/vec2.js`.
- Rope particles carry `kind: "rope"` from `makeRope(world, origin, segments, spacing, pinStart, pinEnd)` in `js/cloth.js`. Consecutive particles carry a constraint with `rest: spacing`. `pinStart` pins particle 0 and `pinEnd` pins the last particle, independently.
- `settings.wind` on the world is `{ x: 140, y: 0 }`, an acceleration in pixels per second squared. Particle integration in `js/world.js` applies `wind * dt * dt` to every particle regardless of kind, beside the per-kind `gravityY` and `damping` fallback from A1.
- The opening state places one soft body and one rope after the two cloth patches. Placement consumes `world.rng.next()` three times in order: soft body center x from `780 + next * 120`, center y from `280 + next * 80`, then rope origin x from `740 + next * 140` at y 40. The soft body has radius 28 and 8 segments. The rope has 10 segments at spacing 24 with the start pinned and the end free.
- `js/render.js` and `js/app.js` cover the new kinds with no change. The opening counters read 138 particles and 237 constraints.
- Headless proof lives in `check.mjs`: opening soft and rope particle counts, wind displacement of every unpinned particle under zero gravity, and maker pinning and constraint counts, with zero new test functions.
- Gate level was standard. Verification at the tested head: `node check.mjs` prints `ok`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`, and the browser load at desktop and phone width with zero console errors and an advancing tick.
