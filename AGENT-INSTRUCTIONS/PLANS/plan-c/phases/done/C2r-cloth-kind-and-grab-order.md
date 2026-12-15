## Phase C2r - Cloth kind and grab order (done)

**Frozen contract:**

- Every cloth particle carries `kind: "cloth"` beside its `id` in the `makeClothPatch` literal in `js/cloth.js`. The merged tree's per-kind gravity, damping, and wind overrides read that field. No other `kind` value and no soft-body or rope maker exists on this branch.
- The grab-order check in `check.mjs` sets `world.settings.windX = 0` before stepping, asserts the grabbed particle's `kind` is `"cloth"`, and ends at exactly `143.75` within `0.001`. `pullGrab(world)` runs first in each substep, before particle integration.
- No `windX` default exists in the `createWorld` settings literal on this branch, and `integrateParticles` reads no `windX`. Plan-a's wind term and its other makers arrive only at the release merge, where the check line takes effect.
