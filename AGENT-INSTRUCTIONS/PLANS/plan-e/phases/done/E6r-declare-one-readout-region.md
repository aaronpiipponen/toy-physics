## Phase E6r - Declare one readout region

**Status:** done.
**Depends on:** E4 and E5 frozen contracts (`phases/done/E4-grouped-panel-and-visible-control-states.md`, `phases/done/E5-finished-presentation-at-desktop-and-phone-width.md`). Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-d-D3.md`.

`js/app.js` declares in a comment directly above the returned `update(world, stepMs, frameRate)` in `mountApp` that the readout group holds the single set of counter outputs and that `update` writes each counter quantity once. The comment is the only change: no executable line, lookup, write, attribute, markup, style or signature changed. At the release merge the duplicate stats writes collapse into the existing counter writes and the surviving outputs keep the `counter-*` ids, with no behaviour difference between the branches.
