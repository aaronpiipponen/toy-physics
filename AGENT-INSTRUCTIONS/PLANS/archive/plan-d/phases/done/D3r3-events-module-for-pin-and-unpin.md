## Phase D3r3 - Events module for pin and unpin

**Status:** done.
**Depends on:** D3r and D3r2 (`phases/done/`).

## Frozen contract

- `js/events.js` exports `recordEvent(world, event)` and `applyEvent(world, event)` for stamped plain objects `{ type, tick, ...payload }`. On this branch the only payloads are `pin { targetId }` and `unpin { targetId }`. Every id-addressed event names its target by `targetId`. There is no `id` event field.
- `recordEvent(world, event)` builds the stamped event `{ ...event, tick: world.tick }`, applies it through `applyEvent(world, stamped)` first, and only then pushes the stamped event onto `world.recordedEvents` and returns it. A rejected event is never recorded.
- `applyEvent(world, event)` never records. It throws a plain `Error` when `event` is not an object (`"event must be an object"`), when `event.tick` is not a non-negative integer (`"event tick must be a non-negative integer"`), when `event.type` is neither `"pin"` nor `"unpin"` (`` `unknown event type ${event.type}` ``), or when no particle carries `event.targetId` (`"pin names no particle"` or `"unpin names no particle"`).
- The `pin` case finds the particle with `particle.id === event.targetId` in `world.particles` and calls `pinParticle(world, particle)`. The `unpin` case finds the particle the same way and calls `unpinParticle(world, particle)`. No case sets `pinned` directly, looks a particle up by array index, or accepts a body as a pin target. The six interaction types throw as unknown types on this branch until the release merge joins them into the same switch.
- The version 1 serializer is untouched: `SCENARIO_VERSION` stays 1, and recorded events and live `id` fields stay out of `serializeWorld` output. A loaded world carries an empty `recordedEvents` and id-less particles and bodies.
- `check.mjs` imports `recordEvent` and `applyEvent` from `./js/events.js` and records an unpin at tick 5 and a pin at tick 20 through `recordEvent(world, { type, targetId })`, reading the stamped `targetId` off the built `Cloth Drape` world. The block asserts the unknown-target, unknown-type and bad-tick rejections and that a rejected event leaves `recordedEvents` unchanged. It adds zero test functions.
