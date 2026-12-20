## Phase E4 - Grouped panel and visible control states

**Frozen contract.** Later phases build on these decisions and guarantees.

**Panel markup.** Each `section.panel-group` in `index.html` has as its first child `<h2 class="group-label" id="group-<data-group>-label">Name</h2>` for the four `data-group` values `tools`, `toggles`, `scenarios` and `camera`, and takes its accessible name from `aria-labelledby` pointing at that heading instead of `aria-label`. `section.readout` keeps `aria-label="Readout"` and its six `span.counter` elements. Controls keep their existing ids, text and outputs.

**Sidebar layout and palette.** `body` is a row flex container. `.hud` is a left column with `flex: 0 0 25%`, 10 px by 12 px padding and 13 px text; at `max-width: 600px` it takes `flex: 0 0 33.333%`, 10 px by 6 px padding and 12 px text. `.stage` fills the remaining width with `flex: 1` and `min-width: 0`. The palette is `#232434` page, `#2e3045` control fill, `#4a4c6b` borders and separators, `#ececf2` text and `#a98ae0` accent; the pressed control fill is `#5a1e9c` with an `#a98ae0` border. No new color is introduced.

**Control and text rules.** `button, select, input` share the control rule with `min-height: 40px`, 6 px by 14 px padding, 1 px `#4a4c6b` border, 6 px radius, `#2e3045` fill and `#ececf2` text. `[aria-pressed="true"]` sets the control's own fill to `#5a1e9c`, border to `#a98ae0` and text to `#ececf2`. The E2 focus rule on `button:focus-visible, select:focus-visible, input:focus-visible` keeps its `2px solid #a98ae0` outline with 2 px offset. Presentation stays by element, group and state selector and never names a control id or a `data-group` value. `.group-label` is 13 px, weight 600, `#ececf2` and `white-space: nowrap`; `.counter` is 13 px with `white-space: nowrap`; both are 12 px inside the phone-width query. `.readout` and `.panel-group` stack their children, separated by 1 px `#4a4c6b` rules, and `.hud` uses a 12 px gap.

**Header.** `js/app.js` line 1 is one present-tense sentence naming the module's HUD wiring and the `aria-pressed="true"` convention. `mountApp` and its behavior are unchanged.

**Boundaries.** No control, listener, JavaScript state, `check.mjs` check, test function, docs page, transition or animation is added in this phase. The E1 counters and clock, E2 focus and reduced-motion start, and E4r `mountApp` return shape stay as frozen.

**Exit state.** The panel is a labelled region beside the larger canvas, grouped into visibly labelled sections with separation, every control is at least 40 px tall with at least 8 px gaps, `aria-pressed="true"` shows on the control itself, and every label and counter reads at 12 px or larger on one line at desktop and phone width.
