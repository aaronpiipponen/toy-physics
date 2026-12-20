# Closing survey cross-check — all area findings (plan-c @ 847b0f2, 2026-12-21)

Scout: independent ops-scout cross-check, read-only, over the four area returns in this folder.

## High-risk seams
All CONFIRMED: pointer input only records events (`js/interaction.js:138-170`, `js/events.js:33-62`); single paused/tool/toggle DOM sync (`js/app.js:29-30,36,44-45`; hooks `js/main.js:41-63`; initial sync `:67`); render additive/no clear (`js/render.js` no `clearRect`, save/translate/scale/restore `:59-89,94-108,113-122`, caller clear `js/main.js:117`); exact `drawWorld` comment (`js/render.js:57`) and five-arg signature `:58`; docs claims match code except B1–B3; `node check.mjs` ok exit 0; branch scope clean (diff 76186fe..HEAD touches plan-c files only; no clock/scenario/preset/solver/contact code); `git status --porcelain` empty; `git diff --check` clean; `node --check` all 13 `js/` modules pass.

## Findings verified
- B1 docs "24 pixels"/"pressed particle" — CONFIRMED (ADJUSTED refs): only `docs/interaction.md:15` says "24 pixels"; radius is 24 world units (`js/interaction.js:7,46` + `js/camera.js:28-33`) = 12–96 CSS px at zoom 0.5–4; `:9` "pressed particle" overstates (`js/interaction.js:31-52` grabs nearest within 24 world units). Source JSDoc `js/interaction.js:30,35` also says "pixels". Real low docs defect.
- B2 keyboard E row overstates erase — CONFIRMED: `docs/interaction.md:41` vs `js/interaction.js:36-38,93-97` (within 24 world units incl pinned, else containing body, else no-op) and accurate Tools paragraph `:15`. G row `:38` has the same omitted reach/no-op condition. Real low docs defect.
- B3 touch sentence omits Reset — ADJUSTED/CONFIRMED: `docs/interaction.md:47` omits Reset (`index.html:30`); touch works on all buttons (`js/app.js:48-71`). Real low docs incompleteness.
- B4 "between zoom 0.5 and zoom 4" — CONFIRMED (optional): `docs/interaction.md:19` vs style guide "write ranges with 'to'". Optional low docs nit.
- D1 stale duplicate `phases/C1-canvas-presentation-and-drag-interaction.md` — CONFIRMED (`:3` active, `:23` Build plan, `:63` checklist beside done C1, `full-plan.md:14` done). Plan-record cleanup: delete.
- D2 three done phase files omit `**Status:** done.` — CONFIRMED (`phases/done/C1-...:1`, `C2r-...:1`, `C2r2-...:1` start at Outcome; six others have Status). Plan-record cleanup.
- D3 `full-plan.md:43` `bodyOutline` "both circle and polygon" — CONFIRMED stale on branch (`js/bodies.js:23-29` circle-only + throw; done C2r3 says circle-only; polygon arrives via plan-b at release merge). Plan-record cleanup: branch-aware wording.
- Area A/C/D PASS claims — CONFIRMED, with minor evidence nits: area D said "14 js files" (13 modules in js/ + check.mjs); `js/world.js` line refs shifted; `sizeCanvas` Math.max(1,...) harmless guard vs literal wording; `onReset` accumulator zeroing belongs to merged plan-d rebuild; aria-pressed styling/polish out of scope; check palette lacks `#3a3c5a` (merge release pass); plan-d done D3r4 uses full viewport.height without FLOOR_BAND_HEIGHT (release merge).

## New findings
1. **Low real plan-c defect — erased item's trail lingers while paused.** `recordTrails` is called only in `stepAndRecord` (`js/main.js:32-35`), while erase removes an item only from `world` (`js/events.js:50-62`). With Trails on and the simulation paused, Erase tool or keyboard E leaves the erased item's stored trail drawn (`js/main.js:119`, `js/render.js:100-107`) until a step, resume or Reset. Contradicts `docs/interaction.md:27` ("trails for particles and bodies") and requirement item 36; not covered by done C3 contract. Small fix: prune stale trail ids when the frame draws (or on erase) so no trail renders for an id absent from `world`. Classification: plan-c defect, low, included in survey remediation.
2. Trivial comment nit: `js/interaction.js:30,35` "within 24 pixels" for a world-space radius (same unit issue as B1). Optional comment wording fix in remediation.
3. Evidence nit only: area D file count 13 modules (14 counting check.mjs); `js/world.js` line refs shifted by C2r3. No product issue.

## Classification summary
- Plan-c remediation: trail-lingering defect; `docs/interaction.md` accuracy fixes B1–B4; `js/interaction.js` JSDoc unit wording; optional tiny check.mjs pruneTrails assertion block (0 new test functions).
- Plan-record cleanup by orchestrator: D1 delete stale duplicate, D2 add Status done lines, D3 full-plan branch-aware wording.
- Out-of-scope list for the survey note: Stats-toggle reflow (polish layout), `#3a3c5a` in merged palette check and plan-d D3r4 viewport height (release merge), recordEvent append order, stepFallingBodies sleeping, createOpeningState literal positions, project.md omission, aria-pressed visual styling/71, other docs pages, coverage nits.
