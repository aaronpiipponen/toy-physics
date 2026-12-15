# Rigid Bodies and Collision Plan

> **Status:** scoped forward plan on branch `plan-b`.
> **Scope:** rigid bodies and collision: circles and convex polygons, the spatial hash, SAT narrowphase, the impulse solver, and the stress preset that item 57 runs (`docs/requirements.md` items 15 to 28). This plan builds the `Stress` preset; the polish plan measures the frame rate at it.
> **Out of scope:** cloth and soft bodies (the cloth plan); drag tools and camera (the interaction plan); scenarios and replay (the scenarios plan); performance polish (the polish plan).
> **Target:** a static playground in which rigid bodies collide, stack and sleep in fixed ticks.
>
> **How to use this plan:** expand exactly one phase into an implementation-grade phase from current code before coding. The cleanup rows are never detailed.

## Phase status

| Phase | Title | Status | Gate level | Depends on | Phase file | Exit state | Move-on gate |
|---|---|---|---|---|---|---|---|
| B1 | Rigid bodies in the step core | active | standard | - | `phases/B1-rigid-bodies-in-the-step-core.md` | rigid circles integrate and rest on the floor with friction | gates green, browser load shows the rigid circles at rest |
| B2 | Spatial hash and SAT contacts | planned | standard | B1 | - | candidate pairs and contacts come from the hash and SAT | gates green |
| B3 | Impulse solver, friction and stacks | planned | standard | B2 | - | contacts resolve by impulse, stacks settle, and a stress preset builds 2,000 bodies through the maker | gates green |
| SV | Closing survey | ready | - | - | - | the survey note is accepted, or its remediation is done | the user accepts the survey results and its remediation is done |
| UT | User test | ready | - | SV | - | the browser stories pass: add a body, toggle trails, run a preset, counter moves, reset reproduces the opening state, with `python3 serve.py` running at the configured `base_url` under the `toy-physics-serve` lock | the merged user test report is accepted |
| REL | Release | ready | - | UT | - | the release is complete and the plan is archived | the user runs `/release` and it completes |

## How to implement this plan

Read `docs/requirements.md` and the code a phase touches before detailing it. Never invent a name. Commit whenever useful. Run the fast gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

## Binding design rules

- Rigid bodies live in a new `js/rigid.js`. The step core in `js/world.js` integrates them. B1 replaces the falling-body step: falling circles become rigid circles through the maker, so only rigid bodies integrate and collide thereafter.
- B1 edits `stepWorld` in `js/world.js` and the vector helpers in `js/vec2.js` for rigid integration. The cloth plan edits the same `stepWorld` and `js/vec2.js` for its constraint pass. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
- Contacts resolve in a deterministic order derived from body identity.

## Starting state

`js/world.js` holds `createWorld`, `createOpeningState` and `stepWorld`. `js/bodies.js` holds falling circles with zero velocity and a floor bounce of restitution 0.5. A rigid body carries angle, angular velocity, mass and inertia.

## Scoped phases

### B1 - Rigid bodies in the step core

`js/rigid.js` with `makeRigidCircle(world, position, radius, density)`; rigid integration inside `stepWorld` replacing the falling-body step (falling circles become rigid circles through the maker); floor contact with friction 0.4 and restitution 0.2 for rigid circles.

### B2 - Spatial hash and SAT contacts

A spatial hash rebuilt each step, SAT narrowphase for polygon and circle pairs, and contact data for the debug draw.

### B3 - Impulse solver, friction and stacks

The impulse solver, per-material-pair friction and restitution, sleeping bodies, and stacks that settle and hold. An impulse applied away from a body's center changes its angle and angular velocity (item 23). `wakeBody(body)` in `js/rigid.js` wakes a sleeping body; the interaction plan's drag and erase tools call it. A `Stress` preset builds 2,000 seeded rigid circles through `makeRigidCircle`; this plan owns that preset and the polish plan measures the frame rate at it.

## Cleanup

The plan ends with the cleanup stage: `SV` surveys the rigid module, the hash and solver, the step order and the tests and docs this plan changed; `REL` releases and archives the plan. The survey includes the final browser load and the user's acceptance of it. These rows are never detailed; the `cleanup` skill holds the instructions. Its UT stories exercise user-visible behaviour the headless checks do not prove: adding rigid bodies and seeing contacts, stacks and sleeping resolve on screen.

## Carry-overs

- The step order inside `stepWorld` in `js/world.js` and the vector helpers in `js/vec2.js` are shared with the cloth plan. The shared files are `js/world.js` and `js/vec2.js`, and the step order is settled through the coordinator before the phase that locks it is detailed.
