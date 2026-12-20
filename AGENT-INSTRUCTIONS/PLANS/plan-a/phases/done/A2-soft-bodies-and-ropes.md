## Phase A2 - Soft bodies and ropes

**Status:** done.

**Frozen contract:**
- `makeSoftBody(world, center, radius, count)` appends a closed loop of `kind: "soft"`, unpinned particles starting at the top with `angle = -Math.PI / 2 + (index / count) * Math.PI * 2`, and one `{ a, b, rest }` distance constraint per adjacent pair including the closing pair. `makeRope(world, origin, count, spacing, pinStart = false, pinEnd = false)` appends a downward chain of `kind: "rope"` particles, pins the first when `pinStart` and the last when `pinEnd`, and adds one distance constraint per adjacent pair.
- `settings.wind` is a `{ x, y }` acceleration in world units per second squared applied to every unpinned particle in `integrateParticles`; its default is `{ x: 300, y: 0 }`. Per-kind `settings.kinds` overrides keep governing gravity and damping.
- `createOpeningState` adds a seeded soft body of 8 particles at radius 16 around a seeded center with its top particle pinned through `pinParticle`, and a seeded rope of 6 particles at spacing 10 with its start pinned, after the two cloth patches and three falling circles, drawing only from `world.rng.next()`.
- Soft-body and rope constraints are `{ a, b, rest }` entries in `world.constraints`, solved by the one `solveClothConstraints` pass from `settings.constraintIterations`; `pinParticle` and `unpinParticle` remain the only pin path and `world.grab` stays outside `world.constraints`.
- `check.mjs` asserts seeded soft/rope placement repeats for the same seed and changes with the seed, the soft body is a closed ring where every particle appears in two internal constraints, ropes carry pinned or free ends with consecutive chain constraints, zero wind with a rope gravity override holds particles still, wind moves them in its configured direction, and zeroed wind with a cloth gravity override leaves cloth particles at tick zero.
