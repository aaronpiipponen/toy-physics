# Closing survey area B — render path, overlays, keyboard module, documentation (plan-c, head 847b0f2)

Scout: ops-scout area B, read-only. All code claims PASS; 3 low documentation precision findings + 1 optional range wording nit.

- `drawWorld` contract — PASS: `js/render.js:57` exact C2r4 doc comment, `:58-90` five-arg signature, save/translate/scale/restore, no `clearRect` in render.js (caller clear `js/main.js:117`), branch floor at `height - 1` x 0..width in `#a3a4b8` lineWidth 2, `KIND_COLORS` and `GRAB_MARK_COLOR` unchanged (`:5-11`).
- Overlays additive under camera transform, no clearing, pairwise distinct colors — PASS: `js/render.js:14,17,93-109,112-123`; colors `#8c90b8`, `#ff4d6d` distinct from kind/material/background/floor line/grab mark and merged E6 floor band `#3a3c5a`; `check.mjs:423-440` asserts exact values and pairwise distinctness.
- Body tracing through `bodyOutline`/`traceOutline` only — PASS: `js/render.js:43-48,51-52,83-85,119`.
- Trails store — PASS: `js/trails.js:4,7-9,16-31` TRAIL_LENGTH 48, newest 48 kept, stale ids deleted, read-only on world; transient `js/main.js:30,45`.
- Keyboard module — PASS: `js/keyboard.js:3-11,13-18,24-44`; ignores repeat/ctrl/meta/alt/non-string/editable targets, preventDefault only mapped, no keyup/aliases.
- **FINDING (low, docs): `docs/interaction.md:15,38,41` says "24 pixels"** while `GRAB_RADIUS = 24` is world units (`js/interaction.js:7,46` against `screenToWorld` `js/camera.js:28-33`, view centre `js/main.js:37-39`); at zoom 1 = 24 CSS px, at zoom 0.5–4 = 12–96 CSS px. `docs/interaction.md:9` says "pressed particle" while a particle within 24 world units is grabbed even without hitting it (`js/interaction.js:31-52`). Suggest "24 world units" or "24 pixels at default zoom" and "particle nearest the pointer" wording.
- **FINDING (low, docs): `docs/interaction.md:41` keyboard E row "Erase the nearest item at the view center" overstates**; `applyPointTool` erases a particle within 24 world units including pinned else body under the point, and does nothing otherwise (`js/interaction.js:36-38,93-97`). Tools paragraph `:15` is correct; table row should match.
- **FINDING (low, docs): `docs/interaction.md:47` touch sentence omits Pause/Reset** ("operate the tool, camera and toggle buttons"); touch clicks work on all buttons including Pause/Reset (`js/app.js:65-71`, `index.html:24,30`), requirement item 31 says operate the controls. Sentence true but incomplete; include controls generally / Pause and Reset.
- Style-guide compliance — PASS (intro 16 words, H1/H2 order/bold labels/table/no internal names/plan refs). Optional nit: `docs/interaction.md:19` "between zoom 0.5 and zoom 4" vs style guide "write ranges with 'to'" (e.g. "from zoom 0.5 to 4").
- Page created in same commit as behavior — PASS (`7f25edf`).
- README.md and docs/requirements.md untouched by plan-c — PASS (`git diff 76186fe..plan-c -- README.md docs/requirements.md` empty).
- Permanent source comments/headers one-sentence, no plan/phase ids/history — PASS.
- Requirements items 29,34,35,36,39,41,61,67 — PASS for branch; 35 visible styling/71 polish and complete 67 pages belong to other plans at merge.

Out-of-scope observations: branch has no visual aria-pressed styling (polish plan); docs/ holds only interaction.md and requirements.md on branch; check.mjs overlay palette lacks `#3a3c5a` (E6 floor band at merge release pass); `sizeCanvas` `Math.max(1,...)` harmless degeneracy guard.
