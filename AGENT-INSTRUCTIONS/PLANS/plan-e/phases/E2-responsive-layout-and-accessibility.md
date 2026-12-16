## Phase E2 - Responsive layout and accessibility

**Status:** active.
**Depends on:** E1 (done, `phases/done/E1-performance-counts-and-the-stress-preset.md`).
**Scope:** every control carries an accessible name and a visible focus indicator, checked headlessly (item 62); `prefers-reduced-motion` starts the page paused on the built preset through the existing Pause state (item 63); the page-level phone-width half of item 64 holds: no horizontal scroll and no overlapping controls outside the grouped panel. The panel clauses of item 64 belong to E4. Items 62 to 64.
**Gate level:** standard - user-visible accessibility behavior in the frame loop start state and stylesheet, no durable state, config or security seam; targeted headless check plus the fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase gives the controls present in this tree an enforced accessible name, generalises the one existing focus rule by element, and starts paused under reduced motion through the existing Pause wiring. It builds no new control, no panel grouping, no settings toggle and no CSS animation to suppress. It does not handle panel layout, visible control states, counter size or docs polish. Those belong to E4, E5 and E3.

**Current state (verified):**
- `index.html:17-18` - the only controls are `button#pause-button` ("Pause") and `button#reset-button` ("Reset"), each with text. No `select` or `input` exists. The readout is `header.hud` (`index.html:10-19`), holding the six counters plus the two buttons. This tree has no `section.readout`, no `section.panel-group` and no `aria-pressed`; plan prose naming those describes a different starting tree and does not govern this phase.
- `style.css:46-49` - `button:focus-visible` gives `outline: 2px solid #a98ae0; outline-offset: 2px;`. No `select:focus-visible` or `input:focus-visible` rule exists. `ui-reference.md` names no accepted reference element, so this rule is the reference styling for the generalised selector, copied as it stands.
- `style.css:20-26` - `.hud` is `display:flex; flex-wrap:wrap; align-items:center; gap:8px 16px`. `style.css:51-60` - `.stage` is `flex:1; min-height:0` and `#scene` is `display:block; width:100%; height:100%`. `index.html:5` carries the viewport meta. No `@media` rule, no `min-width` and no fixed-width element exists.
- `js/app.js:7` - `mountApp(document, hooks)` owns a local `paused` boolean (`js/app.js:16`), flips it on Pause click (`js/app.js:17-21`), sets the button text to "Play" or "Pause", and calls `hooks.onTogglePause(paused)`.
- `js/main.js:18-27` - a second `paused` boolean starts `false` and is set only through `onTogglePause`. `js/main.js:47` steps the world only when not paused. No `matchMedia` or `prefers-reduced-motion` handling exists anywhere in `js/`, `index.html` or `style.css`. Setting only the `js/main.js` flag would leave the app flag and button label saying running, and the first click would pause again instead of resuming.
- `check.mjs` - sequential top-level throw blocks, reads no files, prints `ok` at the end. Runs as `node check.mjs` from the repository root.

**Read first (do not invent):**
- `docs/requirements.md` items 62, 63 and 64.
- `index.html`, `style.css`, `js/app.js`, `js/main.js` and `check.mjs` - the signatures and lines above.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `style.css` - change the selector at line 46 from `button:focus-visible` to `button:focus-visible, select:focus-visible, input:focus-visible`. Keep the two declarations byte-identical. No other stylesheet change unless the browser proof in step 4 measures horizontal overflow or overlap; any such fix is limited to the `.hud` rule and must keep controls inside the header at phone width.
2. `js/app.js` - `mountApp(document, hooks)` reads one added hook field, `hooks.startPaused`. Initialise the local flag as `let paused = hooks.startPaused === true;` and, after the click listener is registered and before the `update` function is returned, set `pauseButton.textContent = paused ? "Play" : "Pause";`. The click handler at `js/app.js:17-21` is unchanged.
3. `js/main.js` - before the `mountApp` call, compute `const startPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;` (global `matchMedia`, as used for the canvas and listeners in this file). Declare `let paused = startPaused;` in place of `let paused = false;` at line 18, and pass `startPaused` as a field of the hooks object given to `mountApp`. `onTogglePause` is unchanged. No other frame-loop change.
4. `check.mjs` - add one throw block before the final `console.log("ok")`. Import `readFileSync` from `node:fs` at the top and read `index.html` with `readFileSync(new URL("./index.html", import.meta.url), "utf8")`. The block fails with a thrown `Error` naming the offending element when any of these holds: a `button` whose stripped text content is empty and whose opening tag has no non-empty `aria-label`; a `select` opening tag with no non-empty `aria-label`; an `input` tag with no non-empty `aria-label`. Match tags with global regular expressions over the HTML string. Text content means the characters between the opening tag and `</button>` with inner tags removed, trimmed. This block is the item 62 check for every control type the plan names, present or added later.
5. Browser proof (Acceptance test below), including phone width and reduced motion. Fix only defects this proof measures, in `style.css` per step 1 or in the two Pause wires per steps 2 and 3.

**Callers / wiring:**
- `js/main.js` is the sole `mountApp` caller and the sole `update` caller. The hooks object gains `startPaused`; no hook is removed or renamed, so `onReset` and `onTogglePause` wiring is untouched.
- No caller of the focus rule exists outside `style.css`. The generalised selector applies by element, so controls added later take the same outline.

**Config / schema:**
- None. The reduced-motion start state is read once at load from the browser media query. Nothing is stored.

**Touched files:**
<!-- touched-files:start -->
- `style.css` - changed: focus-visible selector generalised from `button` to `button`, `select` and `input`.
- `js/app.js` - changed: `mountApp` initialises its pause flag and label from `hooks.startPaused`.
- `js/main.js` - changed: `startPaused` read from `matchMedia("(prefers-reduced-motion: reduce)")` and passed to `mountApp`.
- `check.mjs` - changed: headless check that every `button`, `select` and `input` in `index.html` has text or an `aria-label`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path.
- `js/clock.js` and the simulation core stay DOM-free and untouched; the media query lives in `js/main.js`, which already uses DOM APIs.
- Do not add a second pause flag or a settings surface for reduced motion. The existing Pause button, its label and `onTogglePause` are the one state.
- Do not style this phase by naming a future panel or control id. Presentation applies by element.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: one added throw block for control accessible names (step 4). Zero new test functions; this phase extends the one script within the REPO-RULES section 3a budget.
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the frame loop start state and the stylesheet change.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py --port 8911` under the `toy-physics-serve` lock. Open the page at desktop width. Confirm the tick counter advances, zero console errors, and focus reaches Pause and Reset by keyboard with the `2px solid #a98ae0` outline at `outline-offset: 2px` on each.
- At phone width 390 by 844, confirm `document.documentElement.scrollWidth` does not exceed the viewport width, the header controls do not overlap each other, the tick counter advances, and the console carries no error. Save desktop and phone screenshots.
- With `prefers-reduced-motion: reduce` emulated before load, confirm the tick counter stays at 0, the button reads "Play", and one click on it resumes ticks advancing with the button reading "Pause". With no reduced-motion emulation, confirm the page starts running with the button reading "Pause".

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `node check.mjs` passes with the control-name block, and removing the text of one button in a scratch copy makes it fail.
- [ ] Focus shows the outline on every control type present, by the generalised element selector.
- [ ] Reduced motion starts paused with the "Play" label, and the first click resumes.
- [ ] Phone width holds with no horizontal scroll and no overlapping header controls, proven in the browser.
- [ ] Named checks pass and the browser load reports ticks advancing with zero console errors.
- [ ] Safety commit on branch `plan-e` and a verification receipt.

**Exit:** every control has an accessible name and a visible focus, reduced motion starts the page paused through the one Pause state, and the page holds at phone width.
