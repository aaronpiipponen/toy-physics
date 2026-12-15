# Shared design: plan-c C2 and plan-d D3 (events and identity)

Pair: `plan-c-C2+plan-d-D3`. Held phases: plan-c `C2` (detailed, not implemented),
plan-d `D3` (detailed, not implemented). Landed inputs: plan-c C1's `js/events.js`
(`grab`/`move`/`release` by `targetId`), plan-d D3r2's shared `nextId` counter,
live particle/body ids and `pinParticle`/`unpinParticle` helpers, and plan-d D2's
version 1 serializer.

## One events module

`js/events.js` after the release merge exports one recorder and one applier:

- Event shape: a stamped plain object `{ type, tick, ...payload }`. Payloads:
  `grab {targetId, point}`, `move {point}`, `release {}`,
  `addBody {point, radius}`, `addCloth {point}`, `erase {targetId}`,
  `pin {targetId}`, `unpin {targetId}`. Every id-addressed event names its
  target by `targetId`; there is no separate `id` field.
- `recordEvent(world, event)` stamps `tick: world.tick`, applies the event
  through `applyEvent` first, and only then pushes the stamped event onto
  `world.recordedEvents` and returns it. A rejected event is never recorded.
- `applyEvent(world, event)` handles all eight types in one switch and never
  records. It throws on an unknown type, a bad tick, a missing target, or a
  `move`/`release` with no grab, as each case already specifies.
  - `pin`/`unpin` find the particle by `targetId` and delegate to
    `pinParticle`/`unpinParticle` in `js/cloth.js`. Those helpers are the only
    pin path as an event path; no case sets `pinned` directly.
  - `grab`/`erase` find a particle or body by `targetId`; `addBody`/`addCloth`
    build through the makers exactly as plan-c C2 details.
- On plan-d's branch before the merge, `js/events.js` knows `pin`/`unpin` only
  and throws on any other type as unknown. The six interaction cases join the
  same switch at the release merge. On plan-c's branch before the merge,
  `applyEvent` knows plan-c's six types (after C2 lands) and throws on
  `pin`/`unpin` as unknown; those two cases join at the merge.
- Replay (`replayScenario` on plan-d) copies whole stamped events
  (`{ ...event }`, preserving point, radius and targetId), applies each through
  `applyEvent` before the step of its tick, and leaves exactly the applied
  events on the replayed world. There is no `{type, tick, id}` copy shape.

## Identity through serialization (release merge)

The merged saved shape is version 2, landing at the release merge as both
plans' earlier shared designs already assign:

- `serializeWorld` writes each particle's and body's live `id`, writes
  `nextId`, and writes constraint endpoints as particle `id`s, superseding
  version 1's array-index endpoints.
- `deserializeWorld` validates ids across particles and bodies combined —
  unique positive integers, each below the saved `nextId`, because one counter
  serves both arrays — and validates each endpoint against the restored
  particle ids. It restores particles and bodies carrying their saved ids and
  sets `world.nextId` to the saved counter, so a loaded world stays grabbable,
  erasable and pinnable by `targetId`, and makers after a load never reuse a
  restored id.
- Recorded events are still not part of a saved scenario.
- Neither resolution phase touches the serializer. Plan-d stays on version 1
  on its branch; plan-c has no serializer on its branch. The version 2 bump
  and its validation are release merge-resolution work to this design.

## Resolution phases (each completable on its own branch)

- **Plan-c `C2r3`** (before held `C2`): switch the landed recorder to
  apply-before-push (reject throws before anything is recorded; no passing
  behaviour changes), and update C2's detail to this merged contract — the
  eight named cases, `pin`/`unpin` delegating to the merge-supplied pin
  helpers, whole-event replay copies. C2 itself then implements
  `addBody`/`addCloth`/`erase` on plan-c as detailed.
- **Plan-d `D3r3`** (before held `D3`): create `js/events.js` on plan-d with
  the merged shape — `recordEvent(world, event)` apply-first, `pin`/`unpin`
  by `targetId` delegating to the landed helpers, stamped-object validation
  (unknown type, bad tick, unknown targetId throw) — and adapt `check.mjs`'s
  planned calls to `recordEvent(world, { type: "unpin", targetId })` /
  `{ type: "pin", targetId }`. The pin helpers and the version 1 serializer
  stay untouched. Held `D3` is then re-detailed fresh, dropping its
  events-creation step and keeping `replayScenario` (whole-event copies), the
  Replay button, the stats readout and `docs/scenarios.md`.
- The release merge unions the eight `applyEvent` cases into one switch,
  lands the version 2 identity rules above, and resolves `js/cloth.js` so the
  pin helpers sit beside the merged makers. No commits move between branches.
