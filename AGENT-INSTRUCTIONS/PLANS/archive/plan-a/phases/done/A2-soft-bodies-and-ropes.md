## Phase A2 - Soft bodies and ropes (done)

**Frozen contract:**

- `makeSoftBody(world, center, radius, segments)` in `js/cloth.js` appends `segments` particles of `kind: "soft"` evenly on a circle and one perimeter constraint between consecutive particles and between the last and first, with `rest` from the placed positions. No chord constraints.
- `makeRope(world, origin, segments, spacing, pinnedStart)` in `js/cloth.js` appends `segments + 1` particles of `kind: "rope"` in a row along +x with consecutive constraints of `rest: spacing`. The first particle is pinned exactly when `pinnedStart` is true.
- `settings.windX` on the world settings defaults to 120 in `createWorld`. `integrateParticles` in `js/world.js` applies `windX * dt * dt` to the x move of every non-pinned particle, regardless of kind. No per-kind wind override exists.
- The opening state builds one soft body and one pinned-start rope after the two cloth patches and before the falling circles. The makers draw no randomness and validate no arguments. `createWorld` always sets every setting `integrateParticles` reads, and `settings.kinds` access carries no defensive guard.
- Headless proof in `check.mjs`: the opening world holds 10 soft particles, 8 rope particles and exactly 1 pinned rope particle, a constraint joins the first and last soft particles, all constraints settle within 2 pixels of rest at tick 600, and the zero-gravity override block zeroes `windX` so it isolates gravity.

**Carry-overs completed in A2:** the A1 `settings.kinds` guard removal and the A1r noun-phrase doc comments for `FIXED_DT`, `SUBSTEPS` and `SEED` in `js/world.js`.

**Carry-over into A3 (fix alongside A3 work, no extra tests):**

- `js/cloth.js:1` module header still describes only cloth patches and constraint solving after A2 added the soft-body and rope makers. Rewrite the header in the same edit that adds tearing and the pin helpers, so it names everything the module holds.
