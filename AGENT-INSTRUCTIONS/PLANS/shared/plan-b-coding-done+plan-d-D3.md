# Shared design: pair plan-b-coding-done+plan-d-D3

Settled between the plan-b orchestrator (leader) and the plan-d orchestrator for plan-b's finished
work (phase B3 in flight) and phase D3 of plan-d.

The overlap is the single top-level `check.mjs` script and the interaction of plan-d's replay and
serialization assertions with plan-b's impulse solver and sleeping step.

## `check.mjs` merge target

`check.mjs` stays the single top-level inline script with no test functions.

- The shared starting-tree assertions (opening world state, ids, seeded generator, 600-tick
  determinism, circle outline, grab pull, pin/unpin events and unknown-event throw) exist
  identically on both branches and are kept once in the merged file, not duplicated. `loose`
  belongs to that shared block and remains one declaration.
- plan-b's branch-specific blocks stay intact: circle and polygon mass, inertia and outlines;
  literal SAT and spatial-hash assertions; the `overlap` and `polygonWorld` contact fixtures with
  B3's sleeping marks before `stepWorld`; and B3's material color, restitution pair, friction pair,
  wall contact, off-center impulse, stack/sleep/wake and held-body assertions.
- plan-d's branch-specific blocks stay intact: presets and reset, the serialization fixture with
  `savedPreset` = `Opening`, and the replay block with `replayLive`, `replayLoose`, `replayRecord`
  and `replayed`.
- At the release merge the script is the union: the shared starting assertions once, then plan-b's
  blocks, then plan-d's blocks, plus plan-a, plan-c and plan-e blocks as their shared designs
  already assign. Every assertion and expected value is kept; independent worlds stay isolated; no
  assertion is deleted or weakened; the merged line-1 header names all covered checks.

### Distinct top-level identifiers

plan-b B3's new top-level names must not collide with plan-d's existing or D3 names: `snapshot`,
`first`, `second`, `ids`, `rng`, `a`, `b`, `outline`, `grabbed`, `body`, `point`,
`constraintCount`, `pinned`, `loose`, `unknownThrew`, `presetNames`, `buildPreset`, `stress`,
`resetPreset`, `built`, `tickZero`, `rebuilt`, `savedPreset`, `savedWorld`, `savedRecord`,
`savedParticleIds`, `parsedRecord`, `loadedWorld`, `badRecordCases`, `scenarioRecord`,
`loadedScenario`, `missingPaused`, `pausedThrew`, `badPausedThrew`, `replayLive`, `replayLoose`,
`replayRecord`, `replayed`. plan-b B3 keeps its planned distinct names (`CONTACT_TOLERANCE`,
`heldContact`) and any further top-level name it adds must also be unique. plan-d D3 adds only the
four `replay*` names, none colliding with plan-b.

## Replay against the solver and sleeping contract

No replay code change is needed on either branch.

- plan-d D3's `replayScenario` builds only through `createWorld(seed, width, height)` plus
  `preset.build` and steps through `stepWorld`, applying each event through `applyReplayEvents` at
  its tick before that step. After merge both the live run and the replay execute the same
  deterministic `stepWorld` with plan-b's solver and sleeping: solver contact order derives from
  body ids, sleeping derives deterministically from body state, no `Math.random` or wall clock
  enters the step, and live and replayed worlds share the seeded build state and events. Replay
  equality at the checked tick holds unchanged.
- plan-d D3's assertions compare worlds with one another (two preset builds, replay against live
  at tick 30, saved against loaded stepping in lockstep 5 ticks before save and 30 after load, reset
  against tick zero), not against hardcoded pre-solver circle positions, so plan-b B3's changed
  floor and sleeping dynamics do not alter their expected values.
- Generic serialization copies every plain body field, including plan-b's mass, inertia, angle,
  angularVelocity, restTimer and sleeping, and `deserializeWorld` restores them, so saved and
  loaded worlds step identically. No B3-specific expected position or step-count assumption is
  added to plan-d's blocks.

## Release-merge world seam for replay

The merged base-world builder carries plan-b's transient `contacts: []` and `candidatePairs: []`
beside plan-d's base fields, and plan-d's `serializeWorld` and `deserializeWorld` stay beside the
merged `createWorld`. Transient contacts are rebuilt by the first substep and are never serialized.
D2 validation and the D2 rules stay unchanged. Merging that world base (with plan-a's settings and
opening scene and plan-c's `resizeWorld` from their shared designs) is release merge-resolution
work, recorded here for the replay seam.

## Resolution phases and merge boundary

- plan-b resolution phase `B3r2` (id `B3r` is taken): title "Shared check script and replay solver
  contract". It is a minimal contract-only phase recording this check and replay contract on branch
  `plan-b`, with gates green on the unchanged branch. Held `B3` then returns to `planned` and is
  detailed fresh with the check merge and identifier rule before its implementer.
- plan-d resolution phase `D3r3` (ids `D3r` and `D3r2` are taken): same title "Shared check script
  and replay solver contract". It is a minimal contract-only phase recording this contract on
  branch `plan-d` with gates green on the unchanged head, and assigns the world-base union above to
  the release merge-resolution pass. Held `D3` then returns to `planned` and is re-detailed fresh
  with the check and replay contract (no replay code change for solver or sleeping) before its
  implementer.
- No plan-b files overlap plan-d D3's `js/scenarios.js`, `js/events.js`, `js/main.js`, `js/app.js`,
  `index.html` or `docs/scenarios.md` edits. Only `check.mjs` merges, and the release world
  base/contacts seam belongs to the release merge-resolution pass.
