# Shared design: plan-c C3 and plan-d D3 (stats readout and update surface)

Pair: `plan-c-C3+plan-d-D3`. Held phases: plan-c `C3`, plan-d `D3` (both detailed,
neither implemented). This design extends the settled plan-e readout-collapse
design (`PLANS/shared/plan-e-coding-done+plan-d-D3.md`, recorded in plan-d's D3
detail by its `D3r4` resolution); it does not supersede it.

## One readout region at the merge

- At the release merge exactly one readout region exists: the polish plan's
  readout group holding `counter-tick`, `counter-bodies`, `counter-particles`
  and `counter-constraints`.
- Plan-d's provisional `section.readout` (scenario stats: `#stats-bodies`,
  `#stats-particles`, `#stats-ticks`) collapses into that one readout group at
  the merge, and the `#stats-*` outputs drop. They exist on plan-d's branch
  only, pre-merge, for its own gates.
- The collapsed `counter-*` nodes serve both requirements: item 35's toggled
  readout and item 52's per-scenario stats show the same quantities (tick,
  bodies, particles), plus the HUD constraints count.

## Stats toggle scope

- Plan-c C3's Stats toggle collects `.counter` elements at mount and hides or
  shows every collected element. At the merge that collection is the one
  readout group's counter spans, so toggling Stats off hides the readout
  including the quantities item 52 shows — by identity, not by a separate
  scope rule. There is no state where scenario stats stay visible while the
  HUD counters are hidden.
- `update(world)` keeps writing the counters whether hidden or not, so values
  are current when the readout is shown again.
- On plan-c's branch pre-merge there is no scenario-stats section, so C3's
  behaviour there is unchanged.

## Write collapse and the one update surface

- One merged `update(world)` writes each quantity once, to the `counter-*`
  nodes. Plan-d's `#stats-*` writes drop at the merge with those outputs; no
  duplicate writes survive.
- One `mountApp` at the merge: plan-c's toggles/keyboard wiring and plan-d's
  scenario controls union into the single `mountApp` both branches share.
  Paused state stays on the single `applyPaused` path fixed by the earlier
  plan-d/plan-e settlements, and plan-c's keyboard reaches pause only through
  the same extracted `togglePause()` path the Pause button uses. Neither
  resolution phase creates a second update function.

## Resolution phases (detail amendments only)

Both held phases are unimplemented, so neither resolution phase changes
product code on its branch:

- **Plan-c `C3r`** (before held `C3`): amend C3's detail to state that the
  Stats toggle hides the one post-collapse readout group (the `counter-*`
  nodes, including the quantities item 52 shows) and that `update(world)`
  writes each quantity once.
- **Plan-d `D3r7`** (before held `D3`; `D3r4`–`D3r6` already exist): amend
  D3's detail to state that its `section.readout` spans and `#stats-*` writes
  are provisional pre-merge duplicates that collapse into the one readout at
  the merge and are therefore covered by the Stats toggle post-collapse,
  consistent with what `D3r4` already recorded. Plan-d's branch markup, ids
  and writes are unchanged pre-merge.

At the release merge the two `mountApp` bodies union into one, the panel
groups land per the already-recorded panel settlements (E4 readout group,
plan-d scenarios group, plan-c toggles group), D3's provisional readout is
dropped, and `check.mjs` blocks from both branches coexist textually.
