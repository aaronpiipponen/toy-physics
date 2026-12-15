## Phase A4 - Survey remediation: wording and check coverage (done)

**Frozen contract:**

- The `makeClothPatch` doc comment in `js/cloth.js` states that the maker appends a grid of particles pinning the top row. No code line or signature differs from the pre-remediation maker.
- `docs/cloth.md` states that the `kinds` setting is an empty object by default, so integration reads the world gravity and damping values until an override entry is present for a kind.
- `check.mjs` asserts the opening particle count of 118 beside the existing kind and constraint counts on the opening world.
- `check.mjs` asserts a per-kind damping override of 0: a free cloth particle holding a 10 pixel offset in `previous` stays at its position through one step under zero gravity, zero damping and zero wind overrides.
- `check.mjs` asserts positive wind: a free particle with its constraints removed moves past its start position in x under `windX` 120 with world gravity zeroed.
- `check.mjs` asserts the isolated wall clamps: a free particle beyond the right wall and floor clamps position and `previous` to `world.width` and `world.height`, and a particle beyond the left wall clamps both to 0.
- All four assertions sit inside the independent A2r region of `check.mjs`, before the final `console.log("ok");` line. No existing assertion, import or block changes, and runtime behaviour is unchanged.
