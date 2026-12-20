## Phase E4 - Grouped panel and visible control states

**Status:** done.
**Depends on:** E2 (done).
**Gate level:** standard.

**Contract:**
- `index.html`: the panel is `<section class="panel" aria-label="Controls">` holding `section.readout` then the four `section.panel-group` elements in the order `tools`, `toggles`, `scenarios`, `camera`. Each group keeps its `data-group` and `aria-label` and gains a first-child `<span class="panel-label" aria-hidden="true">` with the matching text `Tools`, `Toggles`, `Scenarios`, `Camera`. Ids `counter-*`, `pause-button`, `reset-button` and `scene`, `main.stage` and the module script tag are unchanged.
- `style.css`: `body` is a row flex container with the font stack `-apple-system, "Segoe UI", Roboto, Cantarell, "DejaVu Sans", sans-serif` and background `#232434`. `.panel` is `flex: 0 0 24%`, a column flex container with `gap: 12px`, `padding: 10px 12px`, `border-right: 1px solid #4a4c6b` and `overflow-y: auto`; at `max-width: 600px` it uses `flex-basis: 33%` and `padding: 8px 6px`. `.readout` is a column with `gap: 4px`. `.panel-group` is a column with `gap: 8px`, `padding-top: 10px` and `border-top: 1px solid #4a4c6b`. `.panel-label` is 13px, `#a3a4b8`, `white-space: nowrap`. `.counter` is 15px with `white-space: nowrap`, and `.counter output` keeps `font-variant-numeric: tabular-nums`. `button, select, input` share one rule with `padding: 6px 14px`, `border: 1px solid #4a4c6b`, `border-radius: 6px`, `color: #ececf2`, `background: #2e3045`, `min-height: 40px` and `max-width: 100%`. `[aria-pressed="true"]` sets `background: #5a1e9c` and `border-color: #a98ae0`. The focus-visible rule keeps its selector, `2px solid #a98ae0` outline and `outline-offset: 2px`. `.stage` adds `min-width: 0`. `#scene` is unchanged. The `.hud` rule and the `display: contents` group flattening are removed.
- `js/app.js` line 1 header reads `// HUD counters and Pause and Reset button wiring.` No code below it changed.
- No test function added or deleted. `check.mjs` is unchanged. No docs page changed.

**Invariants kept:**
- Presentation addresses selectors only: groups by `section.panel-group`, labels by `.panel-label`, state by `[aria-pressed="true"]`, controls by element (`button`, `select`, `input`). `style.css` names no control id or class.
- One paused path: `js/app.js` code, `js/main.js`, `js/clock.js`, the Pause button attributes and `hooks.onTogglePause` are unchanged. The canvas sizing and resize listener are the starting ones in `js/main.js`; this phase adds no JavaScript layout measurement or resize listener.
- The panel is at most one quarter of the viewport width at desktop and one third at phone width, and the canvas is larger than the panel at both widths.
- Counter and label text is at least 12 px, non-wrapping and unclipped at phone width; controls are at least 40 px tall with at least 8 px gaps.
- No build step, backend, dependency, external asset or absolute path. No permanent comment names a plan or a phase.

**Recorded run and gates:**
- Receipt revision `f64af13..4c4c226` (head `4c4c226`). `node check.mjs` printed `ok` and exited 0. `node --check` passed for each `js/` file. `python3 -m py_compile serve.py` and `git diff --check` passed. Browser load on 127.0.0.1:8912 under the `toy-physics-serve` lock at 1280 by 800, 390 by 844 and reduced motion 390 by 844 had zero console errors and an advancing tick counter. Panel width ratio was 0.24 at 1280 and 0.33 at 390, with the canvas larger and no overlap. Controls were 40 px tall with a 48 px gap, all four labelled groups had a 1 px solid top border, counters and labels were 15 px and 13 px with no overflow, phone scroll width equalled client width, the pressed state used `rgb(90, 30, 156)` with an `rgb(169, 138, 224)` border, and Pause and Reset kept the 2 px solid `rgb(169, 138, 224)` focus outline. Reduced motion started with `Play` and `aria-pressed="true"` at tick 0 and resumed through the button. Screenshots at both widths were saved and inspected. The server stopped with its captured PID, the port no longer listened and the lock was released. Not run: agent generation (no agent model or generator files changed), slow gate (none required).

**Guarantees later phases rely on:**
- `section.panel` is the one labelled control region beside `main.stage`. Selectors `.panel`, `.readout`, `.panel-group`, `.panel-label`, `.counter`, `button`, `select`, `input` and `[aria-pressed="true"]` own all panel presentation.
- The body font stack is explicit, so counters and labels render in a proportional UI font at phone width.
- The E2 focus and accessible-name contracts still hold, and `check.mjs` passes unchanged.
