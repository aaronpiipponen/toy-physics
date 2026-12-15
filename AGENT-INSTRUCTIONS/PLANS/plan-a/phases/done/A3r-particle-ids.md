## Phase A3r - Particle ids (done)

**Frozen contract:**

- `createWorld` in `js/world.js` carries `nextId: 1` in the world literal, before `createOpeningState` runs.
- Every particle maker in `js/cloth.js` stamps `id: world.nextId` as the first property of its particle literal and increments `world.nextId` immediately after the literal, before pushing: `makeClothPatch`, `makeSoftBody` and `makeRope`. The merged particle shape is `{ id, kind, position, previous, pinned }`.
- Opening ids assign in creation order: the two cloth patches, the soft body, then the rope. This branch's `makeFallingCircle` in `js/bodies.js` stamps no id; body ids arrive at the release merge from plan-c, per `AGENT-INSTRUCTIONS/PLANS/shared/plan-a-coding-done+plan-c-coding-done.md`.
- No id lookup helper, registry or map exists. Ids have no consumer on this branch beyond the makers and the headless check; the merged tree's grab and erase event cases consume them by `targetId`.
- Headless proof in `check.mjs`: opening particle ids are distinct, increasing in creation order, and below `nextId`, and a newly made soft and rope particle take the next ids, asserted in a block inside the A2r region that builds its own world. The opening scene replays byte-identical.
- The `stepWorld` doc comment in `js/world.js` states the grab bracket slot and carries no `pullGrab` call on this branch. The corrected final step order is release merge work, per the shared design.
