## Phase E4r2 - Declare pressed state on the paused path

**Status:** done.
**Depends on:** E2 frozen contract (`phases/done/E2-responsive-layout-and-accessibility.md`). Shared design: `AGENT-INSTRUCTIONS/PLANS/shared/plan-d-coding-done+plan-e-E4.md`.

`js/app.js` declares in a comment directly above `let paused = hooks.initialPaused;` in `mountApp` that the paused flag, the Pause button label and its `aria-pressed` value change together. The comment is the only change: no code line, attribute, markup or style changed, and the mount label write, the click listener and `hooks.onTogglePause(paused)` stay as they were. E4 sets `aria-pressed` at its mount and toggle sites on this branch against that declaration, and at the release merge the duplicate site visits collapse into plan-d's single `applyPaused` path (flag, label and `aria-pressed` set once, called at mount with `initialPaused`, on toggle, and by `setPaused`) with no behaviour difference between the branches.
