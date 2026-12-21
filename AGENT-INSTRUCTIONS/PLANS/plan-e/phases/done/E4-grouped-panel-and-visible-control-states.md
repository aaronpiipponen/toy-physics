## Phase E4 - Grouped panel and visible control states [DONE]

Implemented and verified. Build instructions retired. Later phases consume these frozen contracts:

- `index.html` has `<aside class="panel" aria-label="Controls">` as the panel landmark containing `section.readout` and four `section.panel-group` elements (`data-group` `tools`, `toggles`, `scenarios`, `camera`). Each section is named by `aria-labelledby` pointing to a visible `h2.panel-label` (`Readout`, `Tools`, `Toggles`, `Scenarios`, `Camera`), and Pause and Reset remain inside the `toggles` and `scenarios` groups. `main.stage` and `canvas#scene` stay outside the panel.
- `style.css` lays the page out as a two-column grid: `minmax(0, 24vw)` for the panel on desktop and `minmax(0, 32vw)` at `max-width: 600px`, with `minmax(0, 1fr)` for the stage and `min-width: 0` on `.panel`, `.readout`, `.panel-group` and `.stage`.
- `.panel` has background `#1b1c29`, `padding: 10px 8px`, `gap: 12px` and a `1px solid #4a4c6b` right border. Inside `max-width: 600px` its padding is `10px 6px` so the constraints counter does not clip at 390 px width. `.readout` and `.panel-group` are column flex boxes with `gap: 8px`; `.panel-group` adds `padding-top: 10px` and a `1px solid #4a4c6b` top border.
- `.panel-label` is 13 px, weight 600, color `#a3a4b8`; `.counter` is a 13 px, `white-space: nowrap` flex row with `justify-content: space-between` and `gap: 8px`; `.counter output` uses tabular numerals. At `max-width: 600px`, `.panel-label` and `.counter` are 12 px.
- Controls are styled by element selectors `button`, `select` and `input`: inherited font, `min-height: 40px`, `padding: 6px 12px`, `border: 1px solid #4a4c6b`, `border-radius: 6px`, text `#ececf2`, background `#2e3045` and `cursor: pointer`.
- `[aria-pressed="true"]` gives the control itself background `#a98ae0`, border-color `#a98ae0` and text `#232434`. The Pause state stays driven by `mountApp` writing the attribute; no script reads panel markup.
- Focus remains `button:focus-visible, select:focus-visible, input:focus-visible { outline: 2px solid #a98ae0; outline-offset: 2px; }`.
- `js/app.js` line 1 is the one-sentence file header; `mountApp(document, hooks)` is unchanged.
- `check.mjs` is unchanged and still checks accessible names of every `button`, `select` and `input` in `index.html`; zero test functions were added or deleted.
- Known carry-over: none. `docs/requirements.md` line 5 remains on the release `docs-pass.md` list.
