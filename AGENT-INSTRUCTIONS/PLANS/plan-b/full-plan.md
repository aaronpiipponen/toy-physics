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
| B1 | Rigid bodies in the step core | done | standard | - | `phases/done/B1-rigid-bodies-in-the-step-core.md` | every body is a rigid circle from `makeFallingCircle`, integrates in the one body step and rests on the floor with friction | gates green, browser load shows the rigid circles at rest |
| B2r | Spatial hash and SAT contact detection | done | standard | B1 | `phases/done/B2r-spatial-hash-and-sat-contact-detection.md` | `stepWorld` rebuilds the spatial hash and reports SAT contacts between the body step and the constraint pass, and candidate pairs grow linearly with body count for a seeded spread | gates green |
| B2 | Convex polygon bodies and polygon outlines | done | standard | B2r | `phases/done/B2-convex-polygon-bodies-and-polygon-outlines.md` | convex polygon bodies carry shape-derived mass and inertia and world-space polygon outlines, and SAT reports polygon-polygon and circle-polygon contacts through `stepWorld` | gates green |
| B3r | Shared outline bounds helper | done | standard | B2 | `phases/done/B3r-shared-outline-bounds-helper.md` | `js/bodies.js` exports `outlineBounds` as the single outline-bounds implementation and `js/spatialHash.js` imports it | gates green |
| B3r2 | Shared check script and replay solver contract | done | minimal | B3r | `phases/done/B3r2-shared-check-script-and-replay-solver-contract.md` | `check.mjs` stays one top-level script with no test functions, records the shared starting assertions, plan-b and plan-d branch blocks, the distinct identifier rule and the replay solver and sleeping contract, and assigns the release-merge world base and contacts seam to the release merge-resolution pass; B3 is re-detailed fresh from this contract | gates green, contract recorded |
| B3r3 | Shared world settings and check allocation contract | done | minimal | B3r2 | `phases/done/B3r3-shared-world-settings-and-check-allocation-contract.md` | plan-b's branch matches the shared contract: `createWorld` carries B1, B2r and B2 state with transient `contacts` and `candidatePairs`, has no `solveContacts`, `js/solver.js`, `outlineBounds` import or outline-bounds `collideBodies`, and no B3 material, sleep or stack behavior; B3's scope boundary, the merged `js/world.js` contract, the merged `check.mjs` import and header union and top-level name allocation are recorded, and the merge-only world and check work is assigned to the release merge-resolution pass | gates green, contract recorded |
| B3 | Impulse solver, friction and stacks | done | standard | B3r3 | `phases/done/B3-impulse-solver-friction-and-stacks.md` | contacts resolve by impulse, stacks settle and sleep, and a held body keeps colliding | gates green |
| B3r4 | Merged check script and opening-state comment contract | done | minimal | B3 | `phases/done/B3r4-merged-check-script-and-opening-state-comment-contract.md` | branch `plan-b` at `ec51cff` matched the shared design: the merged `check.mjs` union, import and top-level-name allocation, world doc-comment resolution and release merge assignment are recorded | gates green, contract recorded |
| SV | Closing survey | done | - | - | - | the survey note `findings/2026-12-21-closing-survey.md` is accepted and its remediation P1 is done | the user accepts the survey results and its remediation is done |
| P1 | Survey remediation: contact geometry, containment and body documentation | done | standard | SV | `phases/done/P1-survey-remediation-contact-geometry-containment-and-body-documentation.md` | off-center stacks settle and sleep, SAT containment depth is correct for contained outlines, material lookup rejects inherited keys, a sleeping grabbed body wakes in the exported step, and `docs/bodies.md` is behavior-level with consistent world-pixel units | gates green and the survey remediation findings are verified |
| UT | User test | done | - | SV | - | the browser stories pass: the opening circles fall and come to rest on the floor, counters move, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| P2 | User-test remediation: opening scene placement and floor line | done | standard | UT | `phases/done/P2-user-test-remediation-opening-scene-placement-and-floor-line.md` | opening circles are loose above a visible inset floor line and clear of the cloth at tick zero, and settled circles rest on the floor line fully visible inside the canvas at desktop and phone widths | gates green and user-test findings P1 and P2 verified |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- Rigid bodies live in `js/bodies.js`. `makeFallingCircle` stays the one circle maker; B1 makes the bodies it returns rigid and replaces the falling-body step, so only rigid bodies integrate and collide thereafter. The polygon maker B2 adds sits beside it. Broadphase, narrowphase and solver modules are named when their phases are detailed.
- B1 edits the body step inside `stepWorld` in `js/world.js`. The cloth plan edits particle integration and the opening state in the same file. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
- Contacts resolve in a deterministic order derived from body `id`.
- This plan builds no preset and asserts no timing. Its scaling proof is structural.

**Seams the starting tree provides.** This plan owns the body side of each:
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

### B2 - Convex polygon bodies and polygon outlines

One convex polygon body maker beside `makeFallingCircle`, with shape-derived mass and inertia, and the world-space `{ kind: "polygon", points }` branch in `bodyOutline`. The spatial hash and SAT contacts land in the resolution phase B2r; this phase proves polygon-polygon and circle-polygon contacts through `stepWorld`.

### B3 - Impulse solver, friction and stacks

The impulse solver in deterministic contact order by body `id`, per-material-pair friction and restitution, an off-center impulse that changes angle and angular velocity (item 23), stacks that settle and hold, and sleeping bodies that skip integration and wake on contact with a moving body. Contact resolution covers floor and wall contacts for polygon bodies as well as body contacts. The grab target never sleeps. A headless check sets `world.grab` on one body, pulls it into another, and asserts the two never overlap past the contact tolerance while held. `docs/bodies.md` describes rigid bodies, materials, collision and sleeping as built.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the body module, the hash and solver, the step order and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: the opening circles falling and coming to rest on the floor on screen. Collisions, stacks and sleeping are proven headless, because the opening scene holds no touching bodies.

## Carry-overs

- The step order inside `stepWorld` in `js/world.js` and the vector helpers in `js/vec2.js` are shared with the cloth plan. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
