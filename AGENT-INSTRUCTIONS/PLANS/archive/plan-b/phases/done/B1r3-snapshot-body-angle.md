## Phase B1r3 - Snapshot body angle (done)

**Frozen contract:**

- `snapshot(world)` in `check.mjs` maps particles from `{ ...particle.position }` and bodies from `{ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity }`. The particle mapping and the `JSON.stringify` equality loops are unchanged, so the 600 tick determinism check covers body angle and angular velocity beside position.
- This shape is the merged snapshot in shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-b-coding-done+plan-d-D3.md` that plan-d D3 replay adopts at the release merge.
- No production file, serializer, saved shape, `createWorld` field or step order changed on this branch. The version 2 serializer extension and the `createWorld` literal union remain release merge work per the shared design.
- Verified at `a67a714`: `node check.mjs` prints `ok`, zero new test functions, palette of gate commands as recorded in the receipt for `71605f7..a67a714`.
