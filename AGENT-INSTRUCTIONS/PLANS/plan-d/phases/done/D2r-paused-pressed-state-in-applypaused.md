## Phase D2r - Paused pressed state in applyPaused

**Status:** done.
**Depends on:** D2 (`phases/done/D2-save-load-export-and-import.md`).

## Frozen contract

- `applyPaused(nextPaused)` in `js/app.js` is the only writer of the Pause button's `aria-pressed` attribute. It sets the paused flag, the button label (`"Play"` when paused, else `"Pause"`) and `aria-pressed` (`String(paused)`) together, so the attribute is true exactly when paused.
- Mount calls `applyPaused(Boolean(hooks.initialPaused))` immediately after the helper definition, before the click listener registration. An absent hook reads as false.
- The Pause click handler and `setPaused` reach the attribute only through `applyPaused`. No other site writes the attribute.
- No markup, style rule, hook wiring, saved-scenario shape or docs page changed. The `[aria-pressed="true"]` style rule arrives with plan-e E4 at the release merge.
