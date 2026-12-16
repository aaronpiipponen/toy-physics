## Phase D4 - Closing survey remediation

**Status:** done.
**Depends on:** D3 (`phases/done/D3-deterministic-replay-and-scenario-stats.md`), D2, D3r2 and D3r3 frozen contracts in `phases/done/`.

## Frozen contract

- `replayScenario` validates every recorded event entry before stepping: a non-object, array, or non-nonnegative-integer tick entry throws, and an entry past the target tick throws. Events at the target tick apply after the final step in array order and are copied onto the replayed world. No event is skipped, sorted, coerced or repaired.
- `applyEvent` rejects a non-integer `targetId` before the type switch, so a missing `targetId` never pins particle 0 of an id-less loaded world. `recordEvent` keeps apply-before-push.
- `deserializeWorld` restores the full validated settings object in one assignment, so every saved settings field survives a round trip. The three default settings keys still fail loud on non-finite values. The saved shape stays version 1.
- The scenarios panel group wraps at phone width with no horizontal overflow, and `#scenario-message` reserves its own header line, so the first message does not change the header height or the canvas backing size. The file input carries a max-width rule so it stays inside the viewport at 360px.
- A successful slot save keeps the saved slot selected and clears the typed slot name. Preset change and Reset clear the scenario message before their hooks run. `presetName` is assigned only after a successful preset build, so a throwing build cannot poison the preset Reset rebuilds.
- `check.mjs` proves the unpin no-touch claim with an offset previous, the exact-reset tick zero, the extra settings key round trip and the paused state through the JSON round trip, the missing-`targetId` rejection on live and restored worlds, and the replayed recorded events with end pin state, including an event stamped at the target tick and loud rejection of past-target and malformed entries.
- `docs/scenarios.md` states the full settings restore and the non-carried live ids, id counter and recorded events, and `README.md` links the page. Release-merge work (version 2 identity, panel labels and 40px height, readout collapse, pointer recording) is untouched by this phase.
