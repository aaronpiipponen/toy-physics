## Phase D1 - Seeded presets and exact reset

**Status:** active.
**Depends on:** D1r (`phases/done/D1r-preset-select-wiring.md`): `PRESETS` with the `Opening` entry, the labelled `preset-select` in the `scenarios` group, `hooks.onPresetChange?.(presetName)` reporting in `mountApp`, and `buildPreset` plus the stored preset name in `js/main.js`.
**Scope:** extend `PRESETS` in `js/scenarios.js` from one entry to six, in this order: `Opening`, `Cloth Drape`, `Rope Drop`, `Ball Rain`, `Stack Corner`, `Stress`. Every `build(world)` clears `world.particles`, `world.constraints` and `world.bodies`, then fills the world only through `createOpeningState(world)`, `makeClothPatch(world, origin, columns, rows, spacing)` and `makeFallingCircle(world, position, radius)`, taking every varying placement from `world.rng` (the generator `createWorld` seeds). Add one `<option>` per new preset to `#preset-select` in `index.html`, in `PRESETS` order, keeping `Opening` selected at page load. Extend `check.mjs` so every preset builds twice with identical serialized positions, `Stress` builds exactly 2,000 bodies, and a fresh `createWorld(SEED, 960, 540)` plus `build` after stepping returns a non-`Opening` preset to its tick zero positions. No change to `js/app.js`, `js/main.js` or `style.css`: switch and Reset rebuild through the D1r wiring, which looks presets up by name.
**Gate level:** standard - user-visible preset scenes and exact rebuild behavior, no persisted state, config or security seam. Targeted headless determinism checks, the fast gate and the browser load gate bound the behavior.
**Simplicity statement:** one `PRESETS` list, one clear step per build, and seeded placement through `world.rng`. This phase does not handle save slots, export, import, replay, scenario stats or `docs/scenarios.md`; those belong to D2 and D3. No second scene-building path, no hand-built particle or body object, and no new randomness source is added.

**Current state (verified):**
- `js/scenarios.js:1-14` - `PRESETS` holds the single `Opening` entry; its `build` clears the three arrays and delegates to `createOpeningState(world)`. It imports only from `./world.js`.
- `js/world.js:16-30` - `createWorld(seed, width, height)` seeds `world.rng` through `createRng(seed)`, then calls `createOpeningState(world)`, so `createWorld` plus any preset `build` yields that preset's scene once, provided `build` clears first.
- `js/world.js:33-39` - `createOpeningState(world)` builds a cloth patch at `{x: 120, y: 60}` with 10 columns, 6 rows, spacing 28, plus three circles at `{x: 200, y: 80}` radius 18, `{x: 320, y: 40}` radius 14 and `{x: 420, y: 120}` radius 22.
- `js/cloth.js:5-31` - `makeClothPatch(world, origin, columns, rows, spacing)` appends a grid of particles (row 0 pinned) plus structural constraints between horizontal and vertical neighbours. A 1-column patch is a vertical chain pinned at its top particle: the rope seam this phase uses.
- `js/bodies.js:4-8` - `makeFallingCircle(world, position, radius)` appends one circle body with zero velocity and returns it. It takes no material or density argument in this tree.
- `js/rng.js:2-13` - `createRng(seed)` returns `{ next() }` with values in `[0, 1)`. `world.rng` is the only generator a build may read.
- `index.html:15-20` - the `scenarios` group holds the labelled select with the single `Opening` option marked `selected`.
- `js/main.js:17-36` - `presetName` starts at `PRESETS[0].name`, `buildPreset(name)` finds the entry by name and throws `Unknown preset: <name>` on a miss, `onPresetChange` stores the name and rebuilds at once, and `onReset` rebuilds the stored preset. Adding entries to `PRESETS` and options needs no `main.js` edit.
- `check.mjs:8-37` - `snapshot(world)` copies particle and body positions; the D1r block asserts `PRESETS[0].name === "Opening"` and compares two `Opening` builds plus plain opening counts. This phase generalizes that block over every preset.

**Read first (do not invent):**
- `docs/requirements.md` items 43, 44, 53 and 55.
- `js/scenarios.js`, `js/world.js`, `js/cloth.js`, `js/bodies.js`, `js/rng.js`, `index.html`, `js/main.js`, `check.mjs` - the signatures and wiring above.

**Build plan:**
1. `js/scenarios.js` - keep the line 1 header. Add imports beside the world import: `import { makeClothPatch } from "./cloth.js";` and `import { makeFallingCircle } from "./bodies.js";`. Add one local helper used by every entry, then write the six entries in the order `Opening`, `Cloth Drape`, `Rope Drop`, `Ball Rain`, `Stack Corner`, `Stress`:
   ```js
   function clearWorld(world) {
     world.particles.length = 0;
     world.constraints.length = 0;
     world.bodies.length = 0;
   }
   ```
   - `Opening` - `clearWorld(world); createOpeningState(world);` (replace the three inline clears with the helper; same behavior).
   - `Cloth Drape` - `clearWorld(world); makeClothPatch(world, { x: 160, y: 50 }, 14, 9, 30);` then `makeFallingCircle(world, { x: 520, y: 80 }, 16)`, `makeFallingCircle(world, { x: 620, y: 140 }, 20)` and `makeFallingCircle(world, { x: 700, y: 60 }, 12)`.
   - `Rope Drop` - `clearWorld(world); makeClothPatch(world, { x: 320, y: 40 }, 1, 14, 26); makeClothPatch(world, { x: 560, y: 40 }, 1, 10, 26); makeFallingCircle(world, { x: 440, y: 90 }, 18);` The 1-column patches are the ropes: each chain hangs from its pinned top particle.
   - `Ball Rain` - `clearWorld(world);` then exactly:
     ```js
     for (let index = 0; index < 40; index += 1) {
       const x = world.rng.next() * world.width;
       const y = world.rng.next() * 240;
       const radius = 10 + world.rng.next() * 12;
       makeFallingCircle(world, { x, y }, radius);
     }
     ```
   - `Stack Corner` - `clearWorld(world);` then a 4 by 4 grid of radius 18 circles in the bottom right corner:
     ```js
     for (let row = 0; row < 4; row += 1) {
       for (let column = 0; column < 4; column += 1) {
         makeFallingCircle(world, { x: world.width - 60 - column * 37, y: world.height - 18 - row * 37 }, 18);
       }
     }
     ```
   - `Stress` - `clearWorld(world);` then exactly:
     ```js
     for (let index = 0; index < 2000; index += 1) {
       const x = world.rng.next() * world.width;
       const y = world.rng.next() * world.height * 0.5;
       const radius = 6 + world.rng.next() * 8;
       makeFallingCircle(world, { x, y }, radius);
     }
     ```
   The rng call order inside each loop (x, then y, then radius) is part of the build: two builds from the same seed consume the same sequence and land identically.
2. `index.html` - inside `#preset-select`, after the `Opening` option, add one option per new preset in `PRESETS` order, value and text equal to the preset name:
   ```html
   <option value="Cloth Drape">Cloth Drape</option>
   <option value="Rope Drop">Rope Drop</option>
   <option value="Ball Rain">Ball Rain</option>
   <option value="Stack Corner">Stack Corner</option>
   <option value="Stress">Stress</option>
   ```
   `Opening` keeps the `selected` attribute. No other markup changes.
3. `check.mjs` - replace the D1r preset block (lines 15 to 37) with one loop over `PRESETS` plus the `Stress` count and the exact-reset assertion, still inside the one script with zero new test functions:
   - Keep the `PRESETS[0].name === "Opening"` assertion.
   - For each preset: build two worlds as `createWorld(SEED, 960, 540)` plus `preset.build(world)`, snapshot both, and throw a plain `Error` naming the preset on a count mismatch, a zero particle and body count together, or a `JSON.stringify` snapshot mismatch. For `Opening` only, also keep the plain-opening count comparison against a bare `createWorld(SEED, 960, 540)`.
   - Assert the `Stress` build holds exactly 2000 bodies.
   - Exact reset on a non-opening preset: build `Cloth Drape` in a fresh world, snapshot it, step that world 120 ticks with `stepWorld`, then build `Cloth Drape` again in a fresh `createWorld(SEED, 960, 540)` and throw unless the snapshot equals the tick zero snapshot. Stepping is the reset simulation; `main.js` performs the same fresh build on Reset in the browser.
   - The existing 600 tick opening determinism block after the preset block stays as it is.
4. `AGENT-INSTRUCTIONS/LOCAL/project.md` - add `js/scenarios.js` (the seeded preset builds) to the repository map list, beside the other `js/` modules. This is the map entry D1r deferred to this phase.
5. Docs - in `docs/requirements.md`, correct item 44 to read "Reset rebuilds the selected preset and reproduces its tick zero positions exactly." (the Reset target is the stored selected preset, not only the opening preset). Items 43, 53 and 55 already state the presets, the preset on page load and the headless double-build check. `docs/scenarios.md` lands with D3. `README.md` names no module list and states no panel element. No other page under `docs/` changes.

**Callers / wiring to update:**
- `js/main.js` - no edit. `buildPreset` finds each new name in `PRESETS`, and `PRESETS[0]` stays `Opening`, so the stored initial preset and the selected option agree.
- `js/app.js` - no edit. The change report passes the option value through, and each option value equals its preset name.

**Config / schema / migrations:**
- None.
- Retained records and their named consumer/owner: none. Presets are code, not stored records.

**Touched files:**
<!-- touched-files:start -->
- `js/scenarios.js` - changed: six-entry `PRESETS` list with the `clearWorld` helper and cloth and body imports.
- `index.html` - changed: five options added to `#preset-select`.
- `check.mjs` - changed: every-preset double-build check, `Stress` count, exact-reset assertion.
- `AGENT-INSTRUCTIONS/LOCAL/project.md` - changed: repository map gains the `js/scenarios.js` entry.
- `docs/requirements.md` - changed: item 44 states Reset rebuilds the selected preset.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Every body comes from `makeFallingCircle` and every particle and constraint from `makeClothPatch` or `createOpeningState`. No preset builds a particle, constraint or body object by hand, and no preset pushes into the world arrays outside `clearWorld`.
- All varying placement comes from `world.rng`. No `Math.random`, no `Date`, no second generator.
- `Opening` stays `PRESETS[0]` and the `selected` option, and every option value equals its preset `name` exactly. `main.js` resolves presets by that string.
- Keep the `Stress` count at exactly 2000 bodies and the `Ball Rain` count at 40.
- No build step, backend, dependency, external asset or absolute path. Relative imports only.
- No Drag button, no `tools` group and no interaction code on this branch.
- Permanent comments never name a plan or a phase.

**Tests:**
- New/changed/deleted: `check.mjs` gains assertions inside the one script and zero new test functions (REPO-RULES §3a). No test file is created or deleted.
- Fast gate: `node check.mjs`, `node --check` on every `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gates: browser load, because `index.html` and `js/scenarios.js` (loaded through `js/main.js`) change. Run it under the `toy-physics-serve` lock with a server this session starts.
- Slow gate (>2 minutes): none. The `Stress` double build inside `check.mjs` is part of the fast gate script.

**Acceptance test:**
- **Executor:** agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py` on the configured port under the `toy-physics-serve` lock, open the page at desktop width and at phone width, and confirm zero console errors and advancing counters with `Opening` selected.
- Select each of `Cloth Drape`, `Rope Drop`, `Ball Rain`, `Stack Corner` and `Stress` in turn. Confirm the tick returns to zero on each switch, the body and particle counts show that preset's scene (`Stress` shows 2000 bodies), and the scene animates after the switch. Click Reset on the last selected preset and confirm the same counts at tick zero, then let the tick advance again.
- Confirm no horizontal scroll and no overlapping controls at either width with the widest option label (`Stack Corner`) showing.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied.
- [ ] `PRESETS` holds the six named entries in order, each `build` clears first and fills only through `createOpeningState`, `makeClothPatch` or `makeFallingCircle` with `world.rng` placement, and `#preset-select` lists all six with `Opening` selected.
- [ ] Switching the select rebuilds at once and Reset rebuilds the stored preset, with no edit to `js/app.js`, `js/main.js` or `style.css`.
- [ ] `check.mjs` passes with the every-preset double-build comparison, the 2000-body `Stress` count and the exact-reset assertion.
- [ ] Browser load confirms every preset switches, counters follow, zero console errors, no overflow at desktop or phone width.
- [ ] Test budget respected (REPO-RULES §3a). The receipt reports functions added and deleted (zero and zero for this phase).
- [ ] Fast phase gate and the browser load conditional gate pass. Slow gates: none.
- [ ] Named docs pages: `docs/requirements.md` item 44 corrected, the repository map gains `js/scenarios.js`, and no page refers to a plan.
- [ ] Safety commit on branch `plan-d` with a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/D1-seeded-presets-and-exact-reset.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** the panel selects among six seeded presets including `Stress`, switching rebuilds at once from the world seed, and Reset reproduces the selected preset's tick zero positions exactly.
