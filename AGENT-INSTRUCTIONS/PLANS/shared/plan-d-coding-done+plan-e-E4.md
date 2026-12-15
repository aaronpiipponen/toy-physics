# Shared design: plan-d D2 and plan-e E4 (paused state and panel)

Pair: `plan-d-coding-done+plan-e-E4`. Held phases: plan-e `E4`; plan-d work is
finished (D2 landed on plan-d before this pair armed), so the design starts from
plan-d's landed code and plan-d's resolution phase covers only what its branch
still has to change.

## One paused-state path in `js/app.js`

Plan-d's landed D2 shape is the merged shape: `mountApp(document, hooks)` returns
`{ update, setPaused }`, and one local `applyPaused(next)` helper inside
`mountApp` is the single path that sets the app paused flag, the Pause button
label (`"Play"` when paused, else `"Pause"`), and `aria-pressed` on the Pause
button (`String(paused)`, true exactly when paused). The Pause click handler
calls `applyPaused` and then `hooks.onTogglePause(paused)`; `setPaused(next)`
calls `applyPaused(next)` without the hook, so a load or import keeps label and
`aria-pressed` in step with the frame loop's paused flag. Mount calls
`applyPaused(initialPaused)`, where `initialPaused` is `hooks.initialPaused`
(plan-e's reduced-motion start, default false when the hook is absent) — never a
hard-coded false, or a reduced-motion start would come up unpaused.

- Plan-d resolution phase `D2r`: add the `aria-pressed` set to the existing
  `applyPaused` helper and call `applyPaused(Boolean(hooks.initialPaused))` at
  mount. Nothing else in `js/app.js` changes.
- Plan-e resolution phase `E4r2`: E4 on plan-e sets `aria-pressed` at its
  mount/toggle sites; the resolution phase declares in `js/app.js` that the
  pressed state lives on the single paused path. At the release merge the
  duplicate site-visits collapse into `applyPaused` (label, flag and
  `aria-pressed` set once, called at mount with `initialPaused`, on toggle, and
  by `setPaused`). No behavior difference between the branches.

## Panel structure in `index.html`

- Plan-e E4 structure is kept: `header.hud` gains `aria-label="Playground
  controls"`; counters wrapped in
  `section.panel-group[data-group=readout][aria-label=Counters]` with an
  `h2.panel-group-label` "Counters"; Pause/Reset wrapped in
  `section.panel-group[data-group=controls][aria-label="Simulation controls"]`
  with an `h2` "Simulation". No sections for control kinds not on that branch.
- Plan-d's landed structure is kept beside it: the `scenarios` panel group holds
  the preset select and the save/load/export/import controls, and
  `#scenario-message` stays exactly as landed — a sibling `<output>` in the
  header beside the counters, outside every group. It is not moved into
  `scenarios` or `readout`.
- Neither branch's resolution phase restructures the other branch's markup.
  Whether the message and the grouped panel overlap or clip at phone width is
  only visible with both landed, so it is a release merge check, not
  resolution-phase work.

## Styles in `style.css`

- Plan-e E4 does not change the existing button box values (padding 6px 14px,
  border 1px solid #4a4c6b, radius 6px, background #2e3045), so plan-d's landed
  `select` and `input` rules mirroring those values stay correct unchanged.
- E4 adds an element rule `button, select, input { font: inherit; min-height:
  40px; }`, the pressed rule `[aria-pressed="true"] { background:#5a1e9c;
  border-color:#a98ae0; }`, panel layout and group/label rules, and counter
  sizing. At the release merge these rules must survive and the element rule
  must apply to all three element kinds (button, select, input) — that is
  release merge-resolution work, stated here so the merge keeps it. No
  resolution phase changes styles for this pair.

## What each plan may rely on

- Each resolution phase is completable on its own branch before REL and needs
  only its own branch's code: D2r reads `hooks.initialPaused` optionally, so
  plan-d passes its gates with no plan-e code present; E4r2's declaration
  likewise changes no behavior on plan-e.
- After the release merge: one `applyPaused` path serves click toggle,
  `setPaused` load/import restore, and the `initialPaused` mount;
  `aria-pressed`, the Pause label and the frame loop's paused flag always
  agree; the panel holds the readout, controls and scenarios groups plus the
  sibling `#scenario-message` output.
