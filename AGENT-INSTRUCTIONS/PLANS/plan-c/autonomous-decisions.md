# Autonomous decisions

- **Proceed with C1's additive shared-file edits without a coordinator channel.** The coordinator's
  hold could not be armed on the active first phases C1 and D1 (tool refused an active row; see
  `findings/coordinator-hold-active-phase-2026-12-20.md`), so the channel cannot open. C1 adds only
  the `tools` group Drag button in `index.html` and its `js/app.js` wiring, leaving Pause, Reset
  and plan-d's additive preset select and `hooks.onPresetChange` contract untouched. Undo: move
  these two additive edits into a resolution phase if a channel later opens; the release merge
  resolves any textual conflict with plan-d.
- **Drag is selected at page load and clicking it keeps it selected.** In C1 the Drag button carries
  `aria-pressed="true"`, a click reasserts the pressed state, and `createPointerDrag` handles
  pointer input unconditionally because Drag is the only tool. Per-tool activation arrives with the
  other tools in C2. Undo: add tool selection state and a predicate when C2 adds the remaining
  tools.
