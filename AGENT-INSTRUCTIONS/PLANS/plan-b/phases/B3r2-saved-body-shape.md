## Phase B3r2 - Saved body shape

**Status:** active.
**Depends on:** B3 (`phases/done/B3-impulse-solver-friction-and-stacks.md`): rigid circles and polygons, sleeping bodies and contact wake in `js/bodies.js`. Shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-coding-done.md` sections "Body entries branch on kind" and "Sleeping state persists": the merged saved-body contract this phase writes into `docs/bodies.md`.
**Scope:** documentation only. Add one section to `docs/bodies.md` stating the saved-body rules: body entries branch on `kind` (`radius` for a circle, `points` for a polygon), per-kind validation, exact maker-literal restore, and verbatim `sleeping`/`restTimer` persistence. No code, test, configuration or other page changes. The serializer extension that writes and reads this shape is release merge-resolution work on plan-d's landed `serializeWorld`/`deserializeWorld`, not a step of this phase.
**Gate level:** minimal - one documentation page changes and runtime behavior cannot change.
**Simplicity statement:** the section states the merged saved-body contract in present tense and adds nothing else. It adds no version claim, no `nextId` rule (the shared design assigns that guard to the plan-d amendment and the release merge), no legacy shape and no error-handling machinery.

**Current state (verified):**
- `docs/bodies.md:1-55` - the page covers rigid bodies, materials, collision, sleeping (`docs/bodies.md:37-43`), and resizing and erasing. No section states a saved-body shape. The Sleeping section at `docs/bodies.md:39-41` states the rest-timer thresholds, the skip-integration rule, and `wakeBody` clearing `sleeping` and `restTimer` (`js/bodies.js:96-99`).
- `js/bodies.js:7-31` - `makeFallingCircle(world, position, radius, density = 1, material = "default")` builds a circle literal with `id`, `kind: "circle"`, `position`, `velocity`, `angle`, `angularVelocity`, `radius`, `density`, `material`, `sleeping: false`, `restTimer: 0`, `mass` and `inertia`, and no `points` field.
- `js/bodies.js:34-74` - `makePolygon(world, position, points, density = 1, material = "default")` builds a polygon literal with the same common fields, `points: points.map((point) => ({ x: point.x, y: point.y }))` at `js/bodies.js:63`, and no `radius` field. It throws `polygon needs at least three points` at `js/bodies.js:38-40`.
- `js/bodies.js:77-93` - `bodyOutline(body)` returns `{ kind: "circle", center, radius }` for a circle and `{ kind: "polygon", points }` in world space for a polygon, and throws `unknown body kind <kind>` otherwise at `js/bodies.js:92`.
- `js/bodies.js:102-123` - `stepRigidBodies(world, dt)` skips integration for a sleeping body at `js/bodies.js:108` and clears `sleeping`/`restTimer` for the grab target at `js/bodies.js:104-107`.
- This branch holds no serializer: `serializeWorld` and `deserializeWorld` live on plan-d's branch in `js/world.js`. Nothing in this phase implements the shape the new section describes.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-coding-done.md` - the exact contract to write: common fields, the circle and polygon branches, per-kind validation, maker-literal restore, and verbatim sleeping persistence.
- `docs/bodies.md` - section order, sentence style and field naming; the new section sits between "Sleeping" and "Resizing and erasing".
- `js/bodies.js` - `makeFallingCircle` (`js/bodies.js:13-27`), `makePolygon` (`js/bodies.js:56-70`), `bodyOutline` (`js/bodies.js:77-93`) and `wakeBody` (`js/bodies.js:96-99`) for the exact common-field set and the unknown-kind error.

**Build plan:**
1. `docs/bodies.md` - insert a new `## Saved body shape` section between the "Sleeping" section (ends `docs/bodies.md:43`) and `## Resizing and erasing` (`docs/bodies.md:45`). The section states, in short present-tense paragraphs:
   - Body entries in a saved scenario share the fields `id` (integer), `kind`, `position`, `velocity`, `angle`, `angularVelocity`, `density`, `material`, `mass` and `inertia`.
   - A circle entry additionally carries `radius` as a finite number and carries no `points` field. A polygon entry additionally carries `points` and carries no `radius` field.
   - `points` holds the body local points in maker order, copied by value with `{ ...point }` per point. Point order is outline- and contact-significant, and a restored polygon holds copies that alias no field of the saved data object.
   - Validation is per kind: a circle entry requires a finite `radius`, and a polygon entry requires `points` to be an array of at least three finite points. Any other `kind` value is invalid at load, matching the unknown-kind error of `bodyOutline`.
   - A load restores each body with exactly the maker literal for its kind: the circle literal of `makeFallingCircle` or the polygon literal of `makePolygon`, with the saved field values in place of the maker defaults.
   - `sleeping` (boolean) and `restTimer` (finite number, at least `0`) are written per body and restored verbatim on load. A restored sleeping body skips integration in the body step until a contact or a grab wakes it, and its restored rest timer carries the progress toward sleeping. Particle `previous` persistence gives bodies the same exact-continuation treatment on this point.
2. No other file changes. `js/bodies.js`, `js/world.js` and `check.mjs` stay untouched, and no other `docs/` page changes.

**Callers / wiring to update:**
- None. No symbol, import, route or page link changes. The new section links to nothing and no existing heading changes.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none added. The section describes saved fields the release merge serializer owns; `sleeping` and `restTimer` already live on each body in `js/bodies.js` with `stepRigidBodies` and `solveContacts` as their consumers.

**Touched files:**
<!-- touched-files:start -->
- `docs/bodies.md` - changed: new "Saved body shape" section stating kind-branched entries, per-kind validation, maker-literal restore and verbatim sleeping persistence.
- Adds: nothing.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Documentation only. MUST NOT change any `js/` file, `check.mjs`, configuration or any other page.
- The section describes the merged saved-body contract only. MUST NOT claim a serializer on this branch writes or reads the shape, and MUST NOT state a scenario version number, a `nextId` rule or a legacy shape.
- MUST NOT name a plan, a phase or this resolution in `docs/bodies.md`. The prose states current contract facts in present tense.
- Follow `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`: no dashes as punctuation, no semicolons, one idea per paragraph, digits for values with units.

**Tests:**
- New/changed/deleted: none. Zero new test functions (REPO-RULES §3a); a documentation-only contract section has no runtime behavior to prove.
- Fast gate: re-read the changed section against the shared design and `js/bodies.js`, then `git diff --check`.
- Conditional gates: none. No page, `js/` module, stylesheet or server changes, so no browser load gate. Agent generation: not run, no agent files change.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** not required - `Not required - automated phase gates prove acceptance`.
- Re-read the new section in `docs/bodies.md` and confirm each stated field, branch rule and persistence rule matches `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-coding-done.md` and the maker literals in `js/bodies.js:13-27` and `js/bodies.js:56-70`.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `docs/bodies.md` holds a "Saved body shape" section between "Sleeping" and "Resizing and erasing" stating the common fields, the `radius` circle branch with no `points`, the `points` polygon branch with no `radius`, by-value point copies in maker order, per-kind validation with at least three finite points, the unknown-kind load rejection, exact maker-literal restore per kind, and verbatim `sleeping` (boolean) and `restTimer` (finite, at least `0`) persistence.
- [ ] No `js/` file, `check.mjs`, configuration or other `docs/` page changed.
- [ ] Test budget respected (REPO-RULES §3a): zero test functions added or deleted.
- [ ] Fast phase gate passes for this documentation change: changed section re-read and `git diff --check` clean. Conditional gates: none. Slow gates: none.
- [ ] The named `docs/` page is updated in this change, is not stale or wrong, and refers to no plan.
- [ ] Safety commit.
- [ ] Revision-bound verification receipt exists.
- [ ] On passing evidence: compress this file into `phases/done/B3r2-saved-body-shape.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.
- [ ] `REVIEW AND ADVANCE` continues in the same session unless the next row is the user-test phase; then leave its `UT` row `ready` and report it, because it has no phase document.

**Exit:** `docs/bodies.md` states the merged saved-body contract (kind-branched `radius`/`points` entries, per-kind validation, exact maker-literal restore, verbatim `sleeping`/`restTimer` persistence) with no code change on this branch.
