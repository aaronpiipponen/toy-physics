## Phase C2r3 - Apply before record (done)

**Frozen contract:**

- `js/events.js` `recordEvent(world, event)` stamps `{ ...event, tick: world.tick }`, calls `applyEvent(world, stamped)` first, and pushes onto `world.recordedEvents` only when application succeeds, then returns the stamped event. A rejected event throws out of `applyEvent` before the push, so it leaves nothing in `world.recordedEvents`. Passing events record and apply exactly as before this ordering change.
- `applyEvent(world, event)` on this branch keeps exactly the `grab`, `move` and `release` cases writing `world.grab`, finds grab targets by `event.targetId`, and throws `unknown event type ${event.type}` otherwise. No `pin` or `unpin` case, pin helper or pin import exists on this branch.
- Merged events contract (pair `plan-c-C2+plan-d-D3`, shared design `PLANS/shared/plan-c-C2+plan-d-D3.md`): at the release merge the same switch gains `pin {targetId}` and `unpin {targetId}`, each finding the particle by `targetId` and delegating to `pinParticle(world, particle)` and `unpinParticle(world, particle)` from `js/cloth.js`, with no case setting `pinned` directly. The eight-case union is release merge work, not branch work. Replay copies whole stamped events (`{ ...event }`, preserving `point`, `radius` and `targetId`), applies each through `applyEvent` before the step of its tick, and leaves exactly the applied events on the replayed world. Every id-addressed event names its target by `targetId`.
- The grab-order check stays at exactly 143.75 within 0.001, with `world.settings.windX = 0` set in its block.
