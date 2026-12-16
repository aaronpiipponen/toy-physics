## Phase C1r2 - Circle id and grab order (done)

**Frozen contract:**

- Circle ids assign from `world.nextId` in `makeFallingCircle`, with the counter in the `createWorld` literal before the opening state runs. The merged maker keeps exactly that assignment, adding plan-b rigid fields and parameters at the release merge.
- `pullGrab(world)` runs first in each substep of `stepWorld`, before particle integration. This supersedes the grab bracket in the earlier plan-a pair settlement (grab between particle integration and the body step). The release merge must not restore that bracket.
- This branch carries no rigid circle fields and no `stepRigidBodies`. Those arrive through the release merge-resolution pass from plan-b. No placeholder version of plan-b machinery belongs on this branch.
- `check.mjs` proves both seams headlessly: opening and made circle ids are distinct, increasing and drawn from `world.nextId`, and a grabbed particle with implicit velocity ends one tick at the pullGrab-first value. No production file changed in this phase.
