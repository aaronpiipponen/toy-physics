## Phase D3r5 - Kind-branched saved shape

**Status:** active.
**Depends on:** D3r4 (`phases/done/D3r4-declare-merge-placement-for-readout-and-replay.md`): the precedent for a detail-only resolution that amends held D3's detail text in place. Shared designs `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-D3.md` (the earlier circle-only version-2 body enumeration and body-only `nextId` guard this phase amends) and `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-coding-done.md` (the amended contract: kind-branched entries, `sleeping`/`restTimer` persistence, and the `nextId` guard over body and particle ids).
**Scope:** plan-detail amendment only. Amend the held D3 detail in `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` so its version-2 saved-shape enumeration is kind-branched, carries `sleeping`/`restTimer` persistence, and validates `nextId` against body and particle ids. No product code, test, markup, style or `docs/` page changes. The serializer extension itself stays release merge-resolution work on the landed `serializeWorld`/`deserializeWorld`; held D3 is re-detailed fresh after this phase lands.
**Gate level:** minimal - only a plan detail file changes and runtime behavior cannot change.
**Simplicity statement:** the amendment replaces the circle-only enumeration with the kind-branched one and the body-only guard with the two-id-space guard, and nothing else. It adds no serializer code, no version bump on this branch, no legacy shape and no new validation beyond the per-kind checks and the one `nextId` guard the shared design names.

**Current state (verified):**
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md:19` - the branch freeze: the saved shape stays version 1 as frozen in D2, and the version 2 bump, body field extension and flipped version assertion are release merge work with no step touching them.
- Same file, build step 2 at `:39` - `js/world.js` receives no change and `serializeWorld` output is unchanged on this branch.
- Same file, Config / schema at `:74` - no schema change on this branch; the version 2 extension is release merge work.
- Same file, Rules at `:93-94` - recorded events stay out of saved scenarios, and the phase must not bump `SCENARIO_VERSION`, extend saved body fields or flip the version assertion in `check.mjs`.
- Same file, Completion checklist at `:123` - `js/world.js`, `serializeWorld`, `deserializeWorld`, `SCENARIO_VERSION` and `style.css` stay unchanged and the saved shape stays version 1 on this branch.
- Same file, build step 9 at `:62` - the `docs/scenarios.md` step states a generic rejection of a format version other than the written one, so the page needs no wording change when version 2 lands.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-D3.md:44-56` - the earlier enumeration this phase amends: body entries carry `kind`, `position`, `velocity`, `radius` plus `id`, `angle`, `angularVelocity`, `density`, `mass`, `inertia` and `material`, and `nextId` is validated strictly greater than every saved body id only.
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-coding-done.md:25-55` - the amended contract: common fields for both kinds, `radius` on circles only, `points` on polygons only (by-value copies in maker order), per-kind validation, exact maker-literal restore per kind, verbatim `sleeping`/`restTimer`, and `nextId` strictly greater than every saved body id and every saved particle id.
- `../plan-d/js/world.js:35` - `SCENARIO_VERSION` is 1 on plan-d's branch. `../plan-d/js/world.js:75-80` - `serializeWorld` writes body entries with `kind`, `position`, `velocity` and `radius` only. `../plan-d/js/world.js:116-124` - `deserializeWorld` requires a finite `radius` on every body. `../plan-d/js/world.js:27-28` - `createWorld` carries `recordedEvents: []` and `nextId: 1` from D3r and D3r2. This phase reads that file and changes nothing in it.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-coding-done.md` - the amended contract and the resolution-phase split (plan-b B3r2, plan-d D3r5, serializer extension at the release merge).
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-D3.md` lines 38 to 66 - the circle-only enumeration and body-only guard being amended, so the replacement text removes exactly those claims.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` - the full held detail; the amendment touches the places named in the build plan and rewrites superseded text in place.
- `../plan-d/js/world.js` - `SCENARIO_VERSION` at `:35`, `serializeWorld` at `:58-82` and `deserializeWorld` at `:85-168`, confirming the branch stays version 1 and untouched.
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/done/D3r4-declare-merge-placement-for-readout-and-replay.md` - the detail-only amendment precedent: amend the held detail text, change no product file.

**Build plan:**
1. `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md`, Depends-on paragraph (`:4`) - append the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-coding-done.md` to the Shared designs list, naming its amendments (kind-branched body entries, `sleeping`/`restTimer` persistence, `nextId` guard over body and particle ids), and add a D3r5 entry naming the merge-enumeration amendments this phase makes in Current state, step 2, Config / schema, Rules and the Completion checklist. Apply the same edit pattern D3r4 used for its entry.
2. Same file, Current state (`:19`) - replace the branch-freeze sentence with two statements: the saved shape on this branch stays version 1 exactly as frozen in D2 with no step touching it, and at the release merge the version 2 enumeration is kind-branched: common fields `id` (integer), `kind`, `position`, `velocity`, `angle`, `angularVelocity`, `density`, `material`, `mass` and `inertia` for both kinds; a circle additionally carries finite `radius` and no `points`; a polygon additionally carries `points` (local points in maker order, copied by value `{ ...point }` each, at least three finite points) and no `radius`; any other `kind` is invalid at load, matching `bodyOutline`; `sleeping` (boolean) and `restTimer` (finite, at least `0`) persist verbatim per body; and `nextId` is a non-negative integer strictly greater than every saved body id and every saved particle id.
3. Same file, build step 2 (`:39`) - keep the no-change decision for this branch, and append that at the release merge `serializeWorld`/`deserializeWorld` extend to the kind-branched enumeration of step 2 above: per-kind validation (finite `radius` for a circle, at least three finite `points` for a polygon), restore with exactly the merged maker literal for the entry kind (`makeFallingCircle` for a circle, `makePolygon` for a polygon), point copies that alias no saved object, verbatim sleeping state, and the two-id-space `nextId` guard. State that this extension is release merge-resolution work and no step of D3 implements it on this branch.
4. Same file, Config / schema (`:74`) - replace the closing branch sentence with: no config key, migration or schema change on this branch, the saved shape stays version 1 here, and the version 2 shape at the release merge is the kind-branched enumeration in Current state, including `sleeping`/`restTimer` persistence and the `nextId` guard over body and particle ids.
5. Same file, Rules (`:93-94`) - keep the recorded-events rule, and extend the version rule to read: do not bump `SCENARIO_VERSION`, extend saved body fields or flip the version assertion in `check.mjs` on this branch; at the release merge the version 2 shape is kind-branched (`radius` on circles only, `points` on polygons only, no cross-kind field), `sleeping` and `restTimer` restore verbatim and never reset on load, points restore as by-value copies, and `nextId` validates strictly greater than every saved body id and every saved particle id. The version assertion flip (version 2 throws becomes version 1 throws) stays in that same release pass.
6. Same file, Completion checklist (`:123`) - amend the item to require `js/world.js`, `serializeWorld`, `deserializeWorld`, `SCENARIO_VERSION` and `style.css` unchanged on this branch with the saved shape at version 1, and require the D3 detail itself to state the kind-branched version 2 enumeration, sleeping persistence and two-id-space `nextId` guard as release merge work.
7. Same file, build step 9 (`:62`) - no wording change. Record in the amended step 2 or Rules text (step 5 above) that the `docs/scenarios.md` page keeps its generic "a format version other than the written one" wording, so version 2 landing at the merge needs no page change.
8. No other file changes. `../plan-d/js/world.js`, every other `js/` file, `check.mjs`, `index.html`, `style.css` and every `docs/` page stay untouched. Do not edit either shared design file.

**Callers / wiring to update:**
- None. No symbol, import, route or caller changes; plan-d's landed serializer keeps its version 1 shape and callers on this branch.

**Config / schema / migrations:**
- None on this branch: no config key, migration or schema change, and `SCENARIO_VERSION` stays 1.
- The amended D3 detail enumerates the release-merge version 2 shape (kind-branched body entries, `sleeping`/`restTimer` persistence, two-id-space `nextId` guard) as merge work. Retained-record inventory: unchanged from the held D3 detail; the amendment adds no field, log or receipt.

**Touched files:**
<!-- touched-files:start -->
- `AGENT-INSTRUCTIONS/PLANS/plan-d/phases/D3-deterministic-replay-and-scenario-stats.md` - changed: version 2 enumeration amended to kind-branched entries with `sleeping`/`restTimer` persistence and the body-and-particle `nextId` guard, stated as release merge work with the branch at version 1.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Plan-detail amendment only. MUST NOT change product code, tests, markup, style, configuration or any `docs/` page, in either worktree.
- MUST NOT bump `SCENARIO_VERSION`, extend `serializeWorld`/`deserializeWorld`, or flip the version assertion in `check.mjs` on plan-d's branch. The kind-branched serializer extension is release merge-resolution work.
- Replace superseded circle-only text in place. MUST NOT leave the earlier `radius`-on-every-body enumeration or the body-only `nextId` guard standing anywhere in the D3 detail, and MUST NOT append a history or review narration section.
- MUST NOT edit `docs/bodies.md` (plan-b's B3r2 owns that page) or either shared design file.
- The amended enumeration states the merged contract only. It must not claim plan-d's branch serializer writes `points`, `sleeping` or ids today.

**Tests:**
- New/changed/deleted: none. Zero new test functions (REPO-RULES §3a); a plan-detail amendment has no runtime behavior to prove.
- Fast gate: re-read every amended passage in the D3 detail against both shared designs, then `git diff --check` on the changed file.
- Conditional gates: none. No page, `js/` module, stylesheet or server changes, so no browser load gate. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required - `Not required - automated phase gates prove acceptance`.
- Re-read the amended D3 detail and confirm: the enumeration is kind-branched with no `radius` on polygons and no `points` on circles, `sleeping`/`restTimer` persist verbatim, the `nextId` guard covers body and particle ids, every statement names the release merge as the landing point, and no product file changed (`git diff --stat` shows the D3 detail only).

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] The D3 detail's Depends-on paragraph names the `plan-b-coding-done+plan-d-coding-done` shared design and the D3r5 amendments.
- [ ] Current state, build step 2, Config / schema, Rules and the Completion checklist in the D3 detail state the kind-branched version 2 enumeration (common fields, circle `radius` only, polygon `points` only with by-value copies and at least three finite points, unknown-kind load rejection, exact maker-literal restore per kind), verbatim `sleeping`/`restTimer` persistence, and the `nextId` guard over every saved body id and every saved particle id, all as release merge work with this branch at version 1.
- [ ] No circle-only enumeration or body-only guard text survives in the D3 detail, and the `docs/scenarios.md` step keeps its generic version wording with no page change.
- [ ] No product code, test, markup, style, configuration or `docs/` page changed in either worktree.
- [ ] Test budget respected (REPO-RULES §3a): zero test functions added or deleted.
- [ ] Fast phase gate passes for this plan-detail change: amended passages re-read and `git diff --check` clean. Conditional gates: none. Slow gates: none.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/D3r5-kind-branched-saved-shape.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** held D3's detail enumerates the kind-branched version 2 saved shape with `sleeping`/`restTimer` persistence and the body-and-particle `nextId` guard as release merge work, plan-d's branch serializer stays version 1 and untouched, and D3 is re-detailed fresh from the amended detail after this phase lands.
