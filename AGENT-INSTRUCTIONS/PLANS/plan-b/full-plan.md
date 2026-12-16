# Rigid Bodies and Collision Plan

> **Status:** scoped forward plan on branch `plan-b`.
> **Scope:** rigid bodies and collision: circles and convex polygons, the spatial hash, SAT narrowphase, the impulse solver and sleeping (`docs/requirements.md` items 15 to 26 and 28, item 58, and the clause of item 30 that a held body keeps colliding), and `docs/bodies.md`, this plan's part of item 67. Item 27's frame rate in a desktop browser is checked with item 57 after the final merge, outside the plans; this plan proves the step structure behind it through item 58.
> **Out of scope:** cloth and soft bodies (the cloth plan); drag tools and camera (the interaction plan); scenarios, presets and replay (the scenarios plan); performance counters and polish (the polish plan).
> **Target:** a static playground in which rigid bodies collide, stack and sleep in fixed ticks.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| B1r | Rigid body step | done | standard | - | `phases/done/B1r-rigid-body-step.md` | every body is a rigid circle from `makeFallingCircle`, integrates in the one body step at the settled slot and rests on the floor with friction 0.4 and restitution 0.2 | gates green, browser load shows the rigid circles at rest |
| B1r2 | Rigid circle id | done | standard | B1r | `phases/done/B1r2-rigid-circle-id.md` | every rigid circle from `makeFallingCircle` carries `id` from `world.nextId`, assigned identically to plan-c's maker | gates green, browser load |
| B1r3 | Snapshot body angle | done | minimal | B1r2 | `phases/done/B1r3-snapshot-body-angle.md` | body entries in `snapshot(world)` also carry `angle` and `angularVelocity` beside `position`, with no production change | `node check.mjs` prints `ok` |
| B1 | Rigid bodies in the step core | done | standard | B1r2 | `phases/done/B1-rigid-bodies-in-the-step-core.md` | every body is a rigid circle from `makeFallingCircle`, integrates in the one body step and rests on the floor with friction | gates green, browser load shows the rigid circles at rest |
| B2 | Spatial hash and SAT contacts | done | standard | B1 | `phases/done/B2-spatial-hash-and-sat-contacts.md` | candidate pairs come from the hash and grow linearly with body count, and contacts come from SAT | gates green |
| B3 | Impulse solver, friction and stacks | done | standard | B2 | `phases/done/B3-impulse-solver-friction-and-stacks.md` | contacts resolve by impulse, stacks settle and sleep, and a held body keeps colliding | gates green |
| B3r | Resize erase contracts | done | minimal | B3 | `phases/done/B3r-resize-erase-contracts.md` | `docs/bodies.md` states outline-extent resize clamps with no wake on resize, and erase waking every remaining body, with no code change | gates green (documentation gate: changed file re-read plus `git diff --check`) |
| B3r2 | Saved body shape | done | minimal | B3 | `phases/done/B3r2-saved-body-shape.md` | `docs/bodies.md` states the kind-branched saved-body rules (`radius` vs `points`) and verbatim `sleeping`/`restTimer` persistence, with no code change | gates green (documentation gate: changed file re-read plus `git diff --check`) |
| B4 | Survey remediation: contact geometry | done | standard | B3 | `phases/done/B4-survey-remediation-contact-geometry.md` | face contacts report the face centre point, contained overlaps report escape depth, circle-polygon uses the closest boundary point, normals orient a->b, inherited material names throw, and the wake/throw/wall/ordering clauses are asserted | gates green, browser load |
| SV | Closing survey | done | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| B5 | User-test remediation: phone layout and opening drop | done | standard | B4 | `phases/done/B5-user-test-remediation-phone-layout-and-opening-drop.md` | at ~390px width the page fits without horizontal scroll, counters and Pause/Reset stay readable and reachable, opening bodies stay inside the phone-size world, and a reload observably shows the circles falling before they rest | gates green, browser load at desktop and phone widths including an early-frame capture after reload |
| UT | User test | ready | - | SV | - | the browser stories pass: the opening circles fall and come to rest on the floor, counters move, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

### B4 - Survey remediation: contact geometry

From `findings/closing-survey-2026-12-16.md` (accepted): face contact points at the face midpoint instead of the first corner; containment depth as escape penetration; circle-polygon axis from the closest point on the polygon boundary; normal orientation when the centre-delta dot is 0; own-property material validation in both makers; `wakeBody` called instead of duplicated assignments; assertions for wake-on-contact, unknown-material throw, right-wall contact and multi-pair ordering; the wording fixes listed in the survey note. No new seam, settings key or storage.

### B5 - User-test remediation: phone layout and opening drop

From the merged user-test report (`user-stories/report.md`, accepted with every problem treated as real and non-interactive): P1/P2 phone-width layout could not be verified and desktop geometry projects past 390px; P3 the initial circle drop was not observable before settling. Make the page hold at ~390px width (no horizontal scroll, counters and Pause/Reset readable and reachable, opening bodies inside a phone-size world) and prove the opening drop observable with an early-frame capture after reload, at desktop and phone widths. No simulation behaviour change beyond what the layout fit requires.

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- Rigid bodies live in `js/bodies.js`. `makeFallingCircle` stays the one circle maker; B1 makes the bodies it returns rigid and replaces the falling-body step, so only rigid bodies integrate and collide thereafter. The polygon maker B2 adds sits beside it. Broadphase, narrowphase and solver modules are named when their phases are detailed.
- B1 edits the body step inside `stepWorld` in `js/world.js`. The cloth plan edits particle integration and the opening state in the same file. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
- Contacts resolve in a deterministic order derived from body `id`.
- This plan builds no preset and asserts no timing. Its scaling proof is structural.
- Merged step order (pair `plan-c-coding-done+plan-b-coding-done`, shared design `PLANS/shared/plan-c-coding-done+plan-b-coding-done.md`): after the release merge `pullGrab(world)` runs first in each substep, before `integrateParticles`, with `stepRigidBodies` at slot 2. `pullGrab` first supersedes the grab bracket in the earlier plan-a pair settlement (grab between particle integration and the body step); the release merge must not restore that bracket. On this branch B1r2 adds no grab machinery.

**Seams the starting tree provides.** On this branch the starting tree provides none of the `id`, `sleeping`, grab, outline or materials seams below (verified when B1r landed, see `phases/done/B1r-rigid-body-step.md`). The phase that needs a seam introduces it. This plan owns the body side of each:
- `makeFallingCircle(world, position, radius, density = 1, material = "default")` in `js/bodies.js`: callers pass three to five arguments. This plan adds mass, inertia, angle and angular velocity behind the same signature.
- `bodyOutline(body)` in `js/bodies.js`: the starting version returns `{ kind: "circle", center, radius }`. This plan adds `{ kind: "polygon", points }` in world space for polygons, and the debug-draw data of item 28 comes from it.
- `sleeping` on every body and `wakeBody(body)` in `js/bodies.js`: the starting `wakeBody` sets `sleeping = false`. This plan owns the sleeping logic and may extend `wakeBody`, for example to reset its own rest timer, without changing its signature.
- `world.grab`: null or `{ target, point }`. The starting `pullGrab` in `js/world.js` wakes a grabbed body and eases its `velocity` toward the point without setting its position. This plan keeps `position` and `velocity` on every body so that pull keeps working, never lets the grab target sleep, and collides a held body like any other.
- `MATERIALS` in `js/bodies.js`: a table from material name to `{ color }`, starting with `default`, and `makeFallingCircle` throws on a name it lacks. This plan adds its materials there with their friction and restitution, and gives each a display color distinct from every other entry and from the page background `#232434`.
- Ids: every body carries `id` from `world.nextId`.

## Starting state

`js/world.js` holds `createWorld`, `createOpeningState` and `stepWorld`. Each substep runs particle integration, `pullGrab`, `stepFallingBodies`, the cloth constraint pass and the wall clamps. `js/bodies.js` holds `makeFallingCircle`, which appends `{ id, kind: "circle", position, velocity, radius, density, material, sleeping: false }` with zero velocity, `bodyOutline`, `wakeBody` and `stepFallingBodies`, which applies gravity and a floor bounce of restitution 0.5. No body carries angle, angular velocity, mass or inertia, and bodies do not collide with each other.

## Scoped phases

### B1 - Rigid bodies in the step core

`makeFallingCircle` returns a rigid circle with angle, angular velocity, and mass and inertia from its radius and density; `stepRigidBodies(world, dt)` in `js/bodies.js` replaces `stepFallingBodies` in `stepWorld`; floor contact with friction 0.4 and restitution 0.2.

### B2 - Spatial hash and SAT contacts

Convex polygon bodies through one polygon maker, with their outline in `bodyOutline`; a spatial hash rebuilt each step whose candidate pairs grow linearly with body count for a seeded spread (item 58, a structural check with no timing); SAT narrowphase for polygon and circle pairs.

### B3 - Impulse solver, friction and stacks

The impulse solver in deterministic contact order by body `id`, per-material-pair friction and restitution, an off-center impulse that changes angle and angular velocity (item 23), stacks that settle and hold, and sleeping bodies that skip integration and wake on contact with a moving body. The grab target never sleeps. A headless check sets `world.grab` on one body, pulls it into another, and asserts the two never overlap past the contact tolerance while held. `docs/bodies.md` describes rigid bodies, materials, collision and sleeping as built.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the body module, the hash and solver, the step order and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: the opening circles falling and coming to rest on the floor on screen. Collisions, stacks and sleeping are proven headless, because the opening scene holds no touching bodies.

## Carry-overs

- The step order inside `stepWorld` in `js/world.js` and the vector helpers in `js/vec2.js` are shared with the cloth plan. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
