# Closing survey note - plan-a (2026-12-20)

Scope surveyed: branch `plan-a` at commit `3e8fb32` (`main..HEAD` changes `check.mjs`, `docs/cloth.md`, `js/cloth.js`, `js/world.js`) against `docs/requirements.md` items 1-12 and 14, `docs/cloth.md`, and this plan's part of item 67.

Method: three read-only `ops-scout` area passes (core simulation; tests and gates; documentation and presentation), then one read-only `ops-scout` cross-check of every finding against files, `main` and scope. The orchestrator ran the fast gate and the final browser load and wrote this note from the saved returns.

## Verification run by the orchestrator

- `node check.mjs` prints `ok`; `node --check js/world.js`, `node --check js/cloth.js`, `python3 -m py_compile serve.py`, `git diff --check` all pass.
- Final browser load of the `plan-a` root at commit `3e8fb32` on an own `python3 serve.py --port 8955` (ports 8912, 8913 and 8914 were occupied by listeners started by other sessions, left untouched; own PID stopped under the `toy-physics-serve` lock): desktop 1280x800 tick 145 -> 291, phone 390x844 tick 146 -> 290, zero console or page errors, counters 3 bodies, 125 particles, 195 constraints. Desktop screenshot showed the two cloth patches, the rope hanging and swinging, and the three circles. Screenshots at `/tmp/opencode/plan-a-survey-desktop.png` and `/tmp/opencode/plan-a-survey-phone.png`.

## Core behavior

No functional defect or duplicated path was found in `js/world.js`, `js/cloth.js`, `js/vec2.js` or `js/rng.js`. Fixed ticks and two substeps, per-kind gravity and damping overrides with zero honored, wind, stretch-limit tearing over all `world.constraints`, the single `pinParticle`/`unpinParticle` path, seeded placement of the opening loop and rope, wall/floor clamps and the single seeded generator match items 1-12, 14. `js/vec2.js` and `js/rng.js` are untouched by the plan.

## In-scope findings and dispositions

1. **Headless checks under-prove plan behavior** (`check.mjs`):
   - Seeded placement is only checked as same-seed determinism (`check.mjs:19-55`); hardcoded loop/rope positions would pass (item 12).
   - Per-kind damping override, positive gravity override, field-level fallback and other kinds keeping world gravity are untested (`check.mjs:192-207`, item 3-4).
   - `settings.constraintIterations` is never varied (item 2); particle wall/floor clamps are unasserted (item 11).
   - Cloth grid counts, top-row pinning and spacing are not asserted (`check.mjs:24-25`, item 5); soft-loop connectivity could be two 6-cycles (item 6); rope adjacency and `pinStart=false`/`pinEnd=true` options are untested (item 7); wind y-axis, magnitude and wind-only pinned skip are unproven (item 10).
   - Tearing test leaves a stale `previous` position (`check.mjs:94`), does not test the exact-limit kept boundary or the default `stretchLimit === 2` (item 8); fixed-step constants and the tick increment are unasserted (item 1); unpin recording and the documented "unless a pointer grab moves it" pinned case are unproven (item 9).
   - `clothAtZero`/`clothAfter` compare by filtered index instead of id (`check.mjs:197-206`); `check.mjs:4` is a dead side-effect cloth import.
   **Disposition:** one survey remediation phase A4 strengthens `check.mjs` with inline assertions, adds no test functions, keeps one final `ok`, and removes the dead import.

2. **Preexisting weak assertions in `check.mjs`:** vacuous `rng.next() >= 0` check (`check.mjs:30-31`), particle-only count comparison (`check.mjs:43-45`), and forbidden exact error-text assertion `startsWith("unknown event type")` (`check.mjs:184-190`, pre-existing from `main`). **Disposition:** the vacuous RNG check is replaced by the seed-dependence check; body length comparison and a throw-only unknown-event assertion are folded into A4. No new test functions.

3. **`docs/cloth.md:15` wording** says `stretchLimit` is the multiple "at which the constraint breaks", while `js/cloth.js:92-94` breaks only strictly above it and `docs/cloth.md:41` states that precisely. **Disposition:** A4 rewords line 15 to "above which".

## User-review items

1. **Requirement 12 wording vs behavior** (`docs/requirements.md:20` says seeded placement puts particles and bodies at seed-derived positions): only the new soft-body loop and rope use `world.rng` (`js/world.js:56-60`); the two cloth patches (`54-55`) and three falling circles (`61-63`) sit at fixed positions, and `docs/cloth.md:31` says so. This was pre-existing for cloth and circles and the plan's A2r scope seeded only the new loop and rope. Choice: amend item 12 to describe current behavior, or seed cloth and body placement from the world seed (behavior change in the opening scene). Recommendation: amend item 12 wording for this plan and leave broader seeded presets to the scenarios plan.
2. **Requirement 5 wording vs grab behavior** (`docs/requirements.md:13` "pinned rows hold their particles in place"): `pullGrab` moves any grabbed particle with no pinned check (`js/world.js:90-105`), and `docs/cloth.md:35` states the exception. Choice: amend item 5 to note the pointer-grab exception, or block grabs on pinned particles (behavior change in the shared step). Recommendation: amend item 5 wording to match the documented behavior.
3. **Plan bookkeeping conflict:** `AGENT-INSTRUCTIONS/PLANS/plan-a/scope.md` says shared `js/world.js`/`js/vec2.js` change only through a coordinator resolution, while `full-plan.md` explicitly authorizes the A1/A2r/A3r edits to `js/world.js` that landed; step order itself never changed. Record for harness owners; no product action.
4. **Stale `drawWorld` comment** (`js/render.js:4` "cloth constraints" while `drawWorld` draws all constraints): resolved at the release merge by plan-c's resolution phase C2r2 per the shared design `PLANS/shared/plan-a-coding-done+plan-c-C2.md`; not changed on the plan-a branch.

## Out-of-scope observations for the owning plans and coordinator

- Presentation/interaction/polish: `js/render.js` uses one particle color for all kinds and constraint color `#ececf2` equals the default material color (`js/render.js:13,21-25`, `js/bodies.js:4`), against requirement 39; `js/app.js:1` header claims toggle and tool `aria-pressed` wiring absent from this tree; `js/main.js:9-13` no device-pixel-ratio backing and resize does not fit bodies (`js/main.js:28-32`); empty tools/camera groups, no frame-rate counter, `display: contents` grouping and button heights below 40 px in `style.css`; README wording and `sh` fence tag.
- Rigid bodies: `js/bodies.js` bodies have no damping/sleeping skip; collision not implemented in this tree.
- Scenarios: no save/load/replay code; `js/world.js:22-26` and `js/events.js:6-7` comments mention load/saved scenario behavior absent from this tree.
- Workspace record: `AGENT-INSTRUCTIONS/LOCAL/project.md` documentation slot still says "none beyond README.md and docs/requirements.md" though `docs/cloth.md` now exists.
