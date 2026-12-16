## Phase D5 - User-test remediation

**Status:** done.
**Depends on:** D1, D2, D3, D4 (`phases/done/` frozen contracts).

## Frozen contract

- Rope Drop builds its two vertical cloth patches at their original origins and spacing, then slants each returned particle left by `index * 10` px with `previous` reset to the slanted position, so both ropes swing when played. The falling circle, pins and constraints are unchanged.
- `stepFallingBodies` in `js/bodies.js` runs one grid-bucketed positional circle separation pass after its gravity, integration and floor bounce loop. Cell size is twice the largest body radius, candidates come only from the 3 by 3 neighbouring cells rebuilt per call, coincident centres separate deterministically along x, and no velocity changes in the pass. `collideBodies` in `stepWorld` still owns wall and floor clamps. Stack Corner spacing is 36 in both axes and holds a four-row stack at tick 400.
- Re-choosing the already selected preset in the Preset select rebuilds it at tick zero through the `click` pair plus `focusout` clear in `js/app.js`. Choosing a different preset rebuilds exactly once through `change`. `mountApp` returns `setPreset(name)`, which sets the select value and the applied preset without firing `change` or calling a hook.
- Saved scenarios stay version 1 with the frozen `serializeWorld` shape. `js/main.js` writes one added top-level `preset` field through `serializeActive` on save and export, and reads it on load and import only after `deserializeWorld` succeeds and only when it matches a preset name, syncing `presetName` and the select so Reset rebuilds the loaded preset. A missing or unknown preset name leaves the selection in place and the load succeeds.
- `check.mjs` proves Rope Drop particle x displacement over 40 px at tick 120, Stack Corner at tick 400 with 16 bodies, at least 14 distinct rounded positions and a vertical span of at least 70 px, and that the deserializer accepts a known or unknown added `preset` field with the same tick and particle count. Zero new test functions.
- `docs/scenarios.md` and `docs/requirements.md` item 49 state the saved preset name, the load and import selection sync, and the re-choose rebuild.
