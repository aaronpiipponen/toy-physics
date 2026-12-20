## Phase E5 - Finished presentation at desktop and phone width

**Status:** done.
**Depends on:** E4r (done), E4 (done), E1 and E2 (done).
**Gate level:** standard.

**Contract:**
- `index.html`: `section.readout` starts with `<span class="panel-label" aria-hidden="true">Readout</span>` before the `tick` counter. All ids, counters, panel groups, labels, button attributes, `main.stage`, `canvas#scene` and the module script tag are unchanged.
- `style.css`: `.panel` adds `background: #1c1d2b` beside its `border-right: 1px solid #4a4c6b` and keeps `flex: 0 0 24%`, column flex, `gap: 12px`, `padding: 10px 12px`, `overflow-y: auto` and the phone-width rule `flex-basis: 33%; padding: 8px 6px`. `body` keeps background `#232434`, so the panel surface is distinct from the canvas surface.
- `style.css`: `.counter` carries `color: #a3a4b8` beside `font-size: 15px` and `white-space: nowrap`; `.counter output` carries `color: #ececf2` beside `font-variant-numeric: tabular-nums`.
- `style.css`: after the `button, select, input` rule and before `[aria-pressed="true"]`, hover on `button`, `select` and `input` excluded by `:not([aria-pressed="true"])` sets `background: #3a3c5a` and `border-color: #a3a4b8`, and active with the same exclusion sets `background: #262840` and `border-color: #a98ae0`. Pressed controls keep `background: #5a1e9c` and `border-color: #a98ae0` while hovered or active. No transition or animation exists.
- No JavaScript, `js/render.js`, `js/clock.js`, `js/world.js`, `check.mjs`, `serve.py`, docs, test function or config/reference-list entry changed. No record is retained.

**Invariants kept:**
- Presentation addresses selectors only: groups by `section.panel-group`, labels by `.panel-label`, state by `[aria-pressed="true"]`, controls by element (`button`, `select`, `input`). `style.css` names no control id or class.
- E4 holds: controls at least 40 px tall with at least 8 px gaps, panel width at most one quarter of the viewport at desktop and one third at phone width, canvas larger than the panel, counters 15 px and labels 13 px with `white-space: nowrap`, no clipping, `.stage { min-width: 0 }`, and visible pressed state on the control.
- E2 and E4r hold: focus-visible outline `2px solid #a98ae0` with `outline-offset: 2px`, Pause and Reset accessible names, reduced motion starting paused through the one paused path, and `mountApp` returning `{ update, setPaused, setSelectedTool }` consumed by `js/main.js`.
- No build step, backend, dependency, external asset or absolute path. No permanent comment names a plan or a phase.

**Recorded run and gates:**
- Receipt revision `d5121c7..52a4381` (head `52a4381`). `node check.mjs` printed `ok` and exited 0. `node --check` exited 0 for each `js/` file. `python3 -m py_compile serve.py` and `git diff --check` exited 0. Browser load on 127.0.0.1:8912 under the `toy-physics-serve` lock at 960 by 540, 390 by 844 and reduced motion 390 by 844 had zero console errors, an advancing tick, and all E5 acceptance values, including the darker panel `rgb(28, 29, 43)`, the `Readout` label, muted counter names with bright values, hover and active control feedback, pressed controls keeping `rgb(90, 30, 156)` and `rgb(169, 138, 224)`, reduced motion starting paused, focus outlines, and all E4 and E2 checks. Screenshots saved at `/tmp/opencode/plan-e-e5-desktop.png`, `/tmp/opencode/plan-e-e5-phone.png` and `/tmp/opencode/plan-e-e5-reduced.png` were inspected. The server stopped with its captured PID, the port no longer listened and the lock was released. A fresh phase-implementation-reviewer pass returned no problems. Not run: agent generation (no agent model or generator files changed), slow gate (none required).

**Guarantees later phases rely on:**
- The panel surface `#1c1d2b` is distinct from the canvas `#232434`, the readout has a visible `Readout` label matching the group labels, and counter names and values use secondary and primary text colors.
- Controls address hover and active feedback by element with the `:not([aria-pressed="true"])` exclusion, so controls added later take the same states without naming a control id or class.
- The E4 panel contract, E2 accessibility and reduced-motion contract and E4r controller contract remain in force for the release and user-test milestones.
