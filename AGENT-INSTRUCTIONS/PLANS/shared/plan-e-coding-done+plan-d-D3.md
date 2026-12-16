# Shared design: plan-e E4/E5 and plan-d D3 (one readout, replay button)

Pair: `plan-e-coding-done+plan-d-D3`. Plan-e leads; E4/E5 are finished on
plan-e, so the design starts from their landed code. Held phase: plan-d
`D3` (retained in D3r3's scope, which touches only `js/events.js` /
`check.mjs`).

## One readout region

At the release merge there is exactly one readout region: plan-e E4's
`section.panel-group[data-group=readout]` holding the six counters
(tick, step ms, fps, bodies, particles, constraints).

Plan-d D3's provisional `section.readout` on its own branch holds
`#stats-ticks` / `#stats-bodies` / `#stats-particles` writing exactly
`world.tick`, `world.bodies.length` and `world.particles.length` — the
same quantities as E4's `counter-tick` / `counter-bodies` /
`counter-particles`. At the merge D3's readout section collapses into
E4's readout group and the three duplicate outputs are dropped. The
surviving outputs keep E4's ids. D3's own-branch acceptance (its readout
values equal those counts) loses nothing by this collapse.

## One update path in `js/app.js`

Merged `update(world, stepMs, frameRate)` writes each counter quantity
exactly once. D3's three stats writes are the same writes, so they
collapse into the existing counter writes; D3's update does nothing
else. `#replay-button`'s click wiring is a separate `mountApp` listener
through `hooks.onReplay` into `#scenario-message`, independent of
counter writing, and survives the merge unchanged.

## Replay button placement

On plan-d's branch D3 lands `#replay-button` inside its scenarios group
after `#import-file` (that tree has no Simulation group). At the release
merge the button moves into the Simulation controls group beside
Pause/Reset. It is found by id in `mountApp`, so moving the element
changes no wiring.

## Styles

No new style rules are needed from D3. `#replay-button` takes the
existing element rule (`button, select, input` min-height 40px), the
unpressed-button hover rule, `:focus-visible` outlines and the
`[aria-pressed="true"]` rule by selector at the merge. Plan-e E5's
button-rule changes (duplicate `font: inherit` removed; hover rule
excluding pressed buttons) are generic and compatible.

## What each plan changes on its own branch

- Plan-d resolution phase `D3r4` (before held D3): detail-only. The
  stats writes and button do not exist on plan-d yet (D3 creates them),
  so there is no code to mark. D3r4 amends D3's detail to state this
  merge placement: readout collapses into E4's one readout group,
  duplicate `#stats-*` outputs dropped, surviving outputs keep E4 ids,
  one update writes each quantity once, and `#replay-button` moves to
  the Simulation group at merge. D3 still lands its provisional
  readout/scenarios placement on its own branch for its own gates.
- Plan-e resolution phase: declaration-only (precedent E4r2/E5r). E4/E5
  are landed and need no behaviour or markup change; the resolution
  records at the readout/panel code that the readout group is the one
  counter region the merge converges on. Completable on plan-e's branch
  alone.

## Release merge

Collapse D3's readout into E4's readout group (drop `#stats-*`, keep
`counter-*` ids), move `#replay-button` into the Simulation group, keep
one update writing each quantity once, and confirm at both widths that
the single readout shows each counter once with no duplication,
clipping or overlap. That merged check is release merge work, not
resolution-phase work.
