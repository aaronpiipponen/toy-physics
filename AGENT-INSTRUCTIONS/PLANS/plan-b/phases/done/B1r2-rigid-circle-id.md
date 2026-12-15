## Phase B1r2 - Rigid circle id (done)

**Frozen contract:**

- `createWorld` in `js/world.js` carries `nextId: 1` in the world literal after `bodies: []` and before `createOpeningState(world)` runs, so the counter exists before the opening bodies are made. No `grab` or `recordedEvents` field is added on this branch.
- `makeFallingCircle(world, position, radius, density = 1, material = "default")` in `js/bodies.js` is the one circle maker. Its literal starts with `id: world.nextId`, `world.nextId += 1` runs immediately after the literal and before `world.bodies.push(body)`, and every rigid field and formula from B1r is unchanged. This supersedes the B1r frozen sentence stating that no id seam exists on this branch.
- The merged substep order after the release merge runs `pullGrab(world)` first, before `integrateParticles`, with `stepRigidBodies` at slot 2. That order supersedes the grab bracket in the earlier plan-a pair settlement. On this branch the step order is untouched and no grab machinery exists.
- Verified at `71605f7`: `node check.mjs` prints `ok` with opening-body id sequence and fresh-maker id assertions in place, zero new test functions, and the browser load shows the rigid circles at rest at desktop and phone widths with zero console errors.
