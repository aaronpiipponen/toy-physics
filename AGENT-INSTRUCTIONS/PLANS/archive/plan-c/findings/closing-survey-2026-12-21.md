# Closing survey - plan-c (interaction) - 2026-12-21

Branch `plan-c`, head `93defc5`, starting head `76186fe`. Survey method: four independent read-only `ops-scout` areas ran in parallel (interaction and input; events, world and bodies; render, panel and loop; tests and documentation), then one independent read-only `ops-scout` cross-checked every finding claim by claim against the code with evidence. The orchestrator wrote this note from the saved returns.

## Verification state

- `node check.mjs` prints `ok`; `node --check` passes for every `js/` file (12 files); `python3 -m py_compile serve.py` passes; `git diff --check` is clean; worktree is clean on `plan-c`.
- Phase receipts carry the browser-load gate evidence at desktop 1280x800 (dpr 1 and 2) and phone 375x667 touch with zero console/page errors, toggle pixel checks, keyboard pause/step/reset and tool keys, touch drag/add/trails, and resize clamp evidence; recorded on unchanged behavior at C3 tested head `ce86d1e`, followed by the docs-only review fix `93defc5`.
- Diff from `76186fe` touches `js/interaction.js`, `js/camera.js`, `js/trails.js`, `js/events.js`, `js/world.js`, `js/render.js`, `js/app.js`, `js/main.js`, `index.html`, `style.css`, `check.mjs` and `docs/interaction.md`. No build step, no external asset, relative asset paths, all randomness from `js/rng.js`, fixed-tick stepping preserved, no fluid or cloth self-collision, pointer input enters only through `recordEvent`.
- Test budget: zero new test functions; all added coverage is inline assertions in the one `check.mjs` script; every pre-existing assertion remains.
- Plan artifacts: C1, C2 and C3 are done with frozen contracts under `phases/done/`; `docs-pass.md` is `None.`; `autonomous-decisions.md` records the serial-run authorization for the shared `js/app.js` and `index.html` edits in C1, C2 and C3.

## Findings to fix

1. **Pointer drag state survives a world reset lazily** - `js/interaction.js:95-97,133-140`, `js/main.js:33-38`. Reset replaces `world` and `camera`, but a held pointer `drag` is cleared only on the next matching pointer move/up/cancel (`js/interaction.js:120-124,128-131`); while the pointer is still held after reset, `onKeyDown` returns before the world check and `onPointerDown` still sees the stale drag. `docs/interaction.md:52` says resetting the world ends a held grab. Fix by clearing a stale held drag or keyboard grab on a world mismatch at the top of `onPointerDown` and `onKeyDown` before their early returns.
2. **Tests assert error-message wording** - `check.mjs:139-141,147-149,233-235`, and pre-existing same pattern at `:69-71`. `REPO-RULES.md` §3a forbids testing wording or exact error text. Replace all four with throw-only assertions.
3. **Pinned-exclusion lookup assertion is vacuous** - `check.mjs:89-100`. Query `(12, 0)` has the pinned particle at distance 12, while unpinned particle 2 is at distance 2 and particle 3 at distance 8, so particle 2 wins even if pinned filtering were removed; `nearestGrabbable`'s unpinned preference is not actually exercised. Move the pinned fixture closer (or query nearer to it) so removing the filter would return the pinned particle.
4. **Small contract test gaps in `check.mjs`** - no assertion that `outlineContains` throws on an unknown outline kind (`js/interaction.js:21`, C1 contract); no nearest-body ranking fixture with two overlapping bodies (`js/interaction.js:219-232`, all current fixtures hold one body); no explicit `world.recordedEvents` assertion for a successful `addCloth` (`check.mjs:195-205`) or `erase` (`check.mjs:218-239`), though requirement 42 names both recorded pointer events.
5. **Interaction doc comment is inconsistent** - `js/interaction.js:46` says the keyboard cursor is null "before the first keyboard tool action", while arrow keys also initialize it (`:144-145`), the same doc block says "first keyboard tool action or arrow press" (`:53-54`), and the C3 contract says "before the first arrow or tool key".
6. **Interaction page overstates keyboard parity** - `docs/interaction.md:41` says keyboard keys provide the same "single step" action as the buttons, but `index.html:17-39` has no single-step button; only `.` single-steps (`js/app.js:91-93`, page `:44`). Reword to match the actual buttons and keys.
7. **Interaction page and code comment understate keys ignored during a pointer drag** - `docs/interaction.md:14` says only "keyboard tool keys" are ignored, and `js/interaction.js:50-52` says "keyboard tool keys"; `js/interaction.js:136-139` ignores all handled keys (arrows, `G`, `B`, `C`, `E`) while `js/app.js:85-97` still handles `P`, `.` and `R`. Align both texts with the behavior.

## Accepted, no action

- Trail test asserts cap length and newest point but not oldest-first history after the cap (`check.mjs:378-385`): C3's check contract asks recording, cap and untracked assertions; an order assertion is optional.
- No headless coverage of `createPointerTools` handlers, `mountApp`, `drawWorld` or `serve.py`: DOM-free core rule and the browser-load gates cover them.
- `resizeWorld` reads `outline.radius` (`js/world.js:65-67`), so polygon outlines would not clamp once polygon bodies exist. On this branch `bodyOutline` only produces circle outlines (`js/bodies.js:24-29`) and the C2 contract specifies clamping at the `bodyOutline` radius; polygon bodies belong to the rigid-body plan. Release merge note: plan-b polygons will need polygon-aware resize handling.
- `render.js:15-16` abbreviated doc summary omits trails, collision shapes and keyboard cursor, but `:17-21` states the full drawing order accurately; harmless.
- Error wording pattern at `check.mjs:69-71` predates plan-c; fixed together with finding 2 because it is the same assertion style in the same script.
- Pre-existing vacuous RNG assertion (`check.mjs:26`, `js/rng.js` returns `[0, 1)`), potential particle-erase grab-clear assertion duplicated by the shared line `js/events.js:70` exercised for bodies, and optional unknown-material/polygon-resize tests: not required by plan-c and outside its diff where noted.
- Unmet requirements 35 visible pressed-state styling, 37 frame-rate counter, 38 visible group layout, 44 selected preset, 63 `prefers-reduced-motion`, 64/65 polish, 71 finish and item 30's held-body collision belong to the polish, scenarios or rigid-body plans per `full-plan.md`.
- `full-plan.md` C1 scoped text and C1 done contract name the historical `createPointerDrag` API, which C2's frozen contract supersedes with `createPointerTools`; phase files are historical contracts, not shipped-code defects.
- `docs/requirements.md` pre-existing style hits ("labelled" at item 38, semicolon at item 64) are untouched by plan-c; `docs-pass.md` `None.` is accurate for this plan.

## Out-of-scope report for the harness / release

- `js/cloth.js:39-41` `unpinParticle` does not reset `previous` to `position`, so unpinning a moving particle inherits stale velocity; `js/cloth.js` is untouched by plan-c and the fix exists on `main` (`bdc1ff3`). Belongs to the cloth starting tree.
- `js/bodies.js:8` `material in MATERIALS` accepts inherited keys so an unknown material like `toString` does not throw; `js/bodies.js` is untouched by plan-c and `main` uses `Object.hasOwn`. Belongs to the rigid-body plan.
- `js/world.js:29-54` `createOpeningState` uses fixed coordinates and never calls `world.rng` (seeded placement, requirement 12); starting-tree code, plan-a/main owns seeded opening placement.
- `js/bodies.js:37-47` `stepFallingBodies` integrates sleeping bodies and ignores world damping/angles (requirements 17/25): unchanged starting tree, rigid-body plan owns it.
- Requirements 43-56 persistence, presets and replay have no module on this branch; assigned to plan-d.
- `AGENT-INSTRUCTIONS/LOCAL/project.md:5,11` repository map omits `js/interaction.js`, `js/camera.js`, `js/trails.js` and `docs/interaction.md`; `AGENT-INSTRUCTIONS/LOCAL/document-writer.md:1` says no documentation set beyond README while `docs/requirements.md` and `docs/interaction.md` exist. Both are shared local harness metadata, read-only in this run; report to the workspace owners.
- Final browser load after the survey remediation is run during remediation/acceptance evidence, because remediation changes `js/interaction.js` and tests/docs.

## Recommendation

One small survey remediation phase (`P4`) fixes findings 1 to 7: a stale-state world-mismatch clear in `js/interaction.js` pointer/keyboard handlers, throw-only error assertions plus a non-vacuous pinned-exclusion fixture and four small inline contract assertions in `check.mjs`, and doc/comment wording fixes in `js/interaction.js` and `docs/interaction.md`. Zero new test functions, no new scope, no new behavior beyond ending stale held state on a replaced world, and no user-owned product change. The findings are otherwise ready for the user's acceptance of the survey.
