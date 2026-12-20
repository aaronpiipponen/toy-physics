# Closing survey area A — interaction input, events, camera (plan-c, branch plan-c, head 847b0f2)

Scout: ops-scout area A, read-only. All frozen-contract claims PASS; no blocking defect.

- Pointer handlers call only `recordEvent`; no direct world writes; drag not added to constraints — PASS. Evidence `js/interaction.js:138-170` (writes only `recordEvent` at `:145,:150,:157,:169`), `js/events.js:33-35`, check `check.mjs:108,113-114`.
- Event shapes, missing ids, unknown tools/events, no-active-grab throws — PASS. Evidence `js/events.js:17-22,34,45,48,51,66,72,81,86,90,96`, `js/camera.js:65`, `js/interaction.js:99,180`, check `check.mjs:124-159,290-296,416-422,572-578`. Coverage gap (not required by frozen contract): `setTool` unknown-tool throw and `outlineContains` unknown-kind throw have no headless assertion.
- grab/move/release/addBody/addCloth/erase, erase grab/constraint cleanup, wake all — PASS. Evidence `js/events.js:11-14,33-62`, check `check.mjs:94-123,314-422`. Body-vs-particle selection uses `"velocity" in target` (`js/events.js:53`) also used in `js/render.js:42`; sound for current and merged plan-b shapes.
- Add-size constants — PASS: `js/events.js:11-14` = 16, 6, 4, 20 per C2.
- Camera math, clamp about viewport centre, screenToWorld, reset, unknown action — PASS. Evidence `js/camera.js:4-65`, `js/main.js:27,46`, check `check.mjs:240-296`.
- nearestGrabbable/nearestErasable 24px, pinned, bodyOutline — PASS. Evidence `js/interaction.js:7,11-67`, check `check.mjs:61-92,298-312`. Boundary at exactly 24 px not asserted (test uses +10 px at `check.mjs:81`), coverage nit only.
- No extra world fields/settings/records — PASS. Only `world.grab` writes in `js/events.js:34,42,52`; world fields exist from seed `js/world.js:36-37`; diff adds C2r3 resize/outlineBounds and event cases only.
- No plan-a/b/d/e code — PASS. No scenario/replay/preset/clock/solver files; diff touches only plan-c files.
- No docs/plan references in permanent comments — PASS. `createPointerDrag` fully removed.
- Requirements 29,30,31,32,33,39,40,41,42 — PASS as far as headless/source can prove; item 30 held-body collision is plan-b merge territory; 31/41 rely on browser gate; at-a-glance distinctness not headless-verifiable.

Out-of-scope observations: item 30 held-body collision needs plan-b solver at merge; `check.mjs:4` bare side-effect `import "./js/cloth.js"` harmless; style.css `.readout[hidden]` is C3 contract.
