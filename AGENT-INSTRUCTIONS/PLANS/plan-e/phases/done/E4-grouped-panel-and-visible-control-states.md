## Phase E4 - Grouped panel and visible control states (frozen contract)

**Status:** done.
**Depends on:** E2 (frozen contract in `phases/done/E2-responsive-layout-and-accessibility.md`).

**Contract guarantees:**
- `index.html` `header.hud` carries `aria-label="Controls"` and holds `section.readout` plus the four `section.panel-group` elements with `data-group` `tools`, `toggles`, `scenarios`, `camera` and their `aria-label` values. No control markup is added and `js/app.js`, `js/main.js`, `js/clock.js` and `js/world.js` are unchanged; `renderPaused()` writes the `aria-pressed` attribute that the pressed-state selector styles.
- `style.css` lays `body` out in a row. `.hud` is a column side panel with `flex: 0 0 25%`, `min-width: 0`, `gap: 8px`, `padding: 10px 12px`, background `#2e3045` and a 1 px `#4a4c6b` right border. At `max-width: 600px`, `.hud` uses `flex-basis: calc(100% / 3)` and 8 px left and right padding so the counter fits the panel content width. `.stage` takes the remaining width with `flex: 1; min-width: 0; min-height: 0;`.
- `section.readout` and `section.panel-group` are flex columns with `gap: 8px`. `.panel-group` has 8 px top padding and a 1 px `#4a4c6b` top border. Each section's `::before` shows its `attr(aria-label)` at 12 px, `line-height: 1.2`, `#ececf2` and `white-space: nowrap`.
- `.counter` text is 12 px and nowrap. `button, select, input` share `min-height: 40px` with the existing padding, border, radius, colors and focus outline. `[aria-pressed="true"]` sets background and border `#a98ae0` and text `#232434` on the control itself.
- Browser load evidence: at 960 by 540 the panel is 240 px wide, the stage 720 px, counters and labels stay on one line, and controls are 40 px tall with at least 8 px gaps; at 390 by 844 the panel is 130 px wide, the stage 260 px, `scrollWidth` equals `clientWidth`, and no counter or label overflows its section. The tick advances, the Pause button toggles between `aria-pressed="false"` with `Pause` and `aria-pressed="true"` with `Play`, and there are zero console errors at both widths.
- No test function is added or deleted, `check.mjs` stays unchanged, and no `docs/` page or `README.md` changes.

**Carry-over findings:** none.
