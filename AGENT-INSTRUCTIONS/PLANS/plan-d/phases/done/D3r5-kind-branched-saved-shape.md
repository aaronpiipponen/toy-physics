## Phase D3r5 - Kind-branched saved shape

**Status:** done.
**Depends on:** D3r4 (`phases/done/`).

## Frozen contract

- Detail-only resolution per `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-coding-done.md`, amending the earlier circle-only enumeration and body-only `nextId` guard in `plan-b-coding-done+plan-d-D3.md`. No product code, test, markup, style or `docs/` page changed.
- The held D3 detail states the version 2 saved shape at the release merge as kind-branched: common fields `id`, `kind`, `position`, `velocity`, `angle`, `angularVelocity`, `density`, `material`, `mass` and `inertia`; a circle additionally carries finite `radius` and no `points`; a polygon additionally carries local `points` in maker order, copied by value, at least three finite points, and no `radius`; any other `kind` is invalid at load. Each body restores with exactly the merged maker literal for its kind.
- `sleeping` (boolean) and `restTimer` (finite, at least `0`) persist verbatim per body and never reset on load. `nextId` is a non-negative integer strictly greater than every saved body id and every saved particle id.
- The serializer extension, the `SCENARIO_VERSION` bump and the flipped version assertion in `check.mjs` are release merge-resolution work on the landed `serializeWorld`/`deserializeWorld`. On plan-d's branch the saved shape stays version 1 untouched, and `docs/scenarios.md` keeps its generic wording for a format version other than the written one.
