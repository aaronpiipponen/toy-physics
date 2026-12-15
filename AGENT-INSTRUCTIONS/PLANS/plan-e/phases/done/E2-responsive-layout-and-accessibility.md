## Phase E2 - Responsive layout and accessibility

**Status:** done.
**Depends on:** E1 (`phases/done/E1-performance-counts-and-the-stress-preset.md`).

Every `button`, `select` and `input` in `index.html` carries an accessible name as its text or a non-empty `aria-label`, guarded by the accessible-name assertion in `check.mjs` over the page markup. Every control element shows the same visible focus indicator: a 2px solid `#a98ae0` outline with a 2px offset under `:focus-visible`, styled by element selector so controls added anywhere take it. A `prefers-reduced-motion: reduce` setting at load starts the simulation paused through the same Pause state the button toggles: `js/main.js` reads the setting once and passes `initialPaused` to `mountApp`, which starts its paused copy from it and labels the button `Play`; activating it resumes through the existing toggle. At phone width the header wraps, so the page holds with no horizontal scroll and no overlapping header controls. Grouped-panel presentation, control size, visible pressed state and counter size belong to E4.
