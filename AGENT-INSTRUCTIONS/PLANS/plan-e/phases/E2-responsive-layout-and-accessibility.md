## Phase E2 - Responsive layout and accessibility

**Status:** active.
**Depends on:** E1 (`phases/done/E1-performance-counts-and-the-stress-preset.md`).
**Scope:** the page-level halves of `docs/requirements.md` items 62, 63 and 64. Every control in `index.html` carries an accessible name and a visible focus indicator; a `prefers-reduced-motion` setting starts the simulation paused, through the same Pause state the button toggles; and at phone width (390 by 844) the page has no horizontal scroll and no overlapping controls outside the grouped panel. The grouped-panel clauses of item 64 belong to E4.
**Gate level:** standard - user-visible accessibility and start state, no durable state, config or security seam. Targeted headless check, fast gate and the browser load gate bound the risk.
**Simplicity statement:** this phase adds no control, panel, media query or framework. It generalizes the one existing focus rule to every control element, starts the existing paused state from the operating system setting, and guards accessible names in the existing headless script. It does not handle panel grouping, control size, visible pressed state or counter size (E4), finished presentation (E5) or README prose (E3). A measured phone-width overflow is reported with its measurement rather than hidden by clipping.

**Current state (verified):**
- `index.html:17-18` - the only controls are `<button id="pause-button">Pause</button>` and `<button id="reset-button">Reset</button>`. Each carries its accessible name as its text. No `select` or `input` exists in the page, and no `aria-label` stands on a control.
- `style.css:46-49` - `button:focus-visible` gives a 2px solid `#a98ae0` outline with a 2px offset. No other element has a focus rule. `style.css:2-4` sets `box-sizing: border-box` on every element.
- `style.css:20-26` - `.hud` is a wrapping flex row (`flex-wrap: wrap`, gap `8px 16px`, padding `10px 14px`), so the six counters and two buttons wrap at phone width instead of overflowing. `style.css:51-60` gives `.stage` and `#scene` the remaining height with `min-height: 0`. No media query exists.
- `js/main.js:18` - `let paused = false;` starts the simulation running. `js/main.js:19-27` mounts the app with `onReset` and `onTogglePause(nextPaused)` hooks. `js/main.js:56` runs ticks only while not paused.
- `js/app.js:4` - `mountApp(document, hooks)` returns the counter update function. `js/app.js:13-18` keeps its own `paused` copy, flips it on Pause click, writes `Play` or `Pause` as the button text, and calls `hooks.onTogglePause(paused)`. The button text is the only accessible name the Pause control carries, and it changes with state.
- `check.mjs` - one sequential script with `throw` assertions and no test functions. It reads no file and imports only product modules and Node built-ins are unused so far.
- `docs/requirements.md:82-84` - items 62, 63 and 64 as scoped above. `README.md` states only the run commands and names no control, layout or motion behaviour, so nothing in it goes stale.

**Read first (do not invent):**
- `js/main.js`, `js/app.js`, `index.html`, `style.css` and `check.mjs` - the signatures and rules above.
- `docs/requirements.md` items 62, 63 and 64, and `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**
1. `js/main.js` - before the `mountApp` call, compute `const startsPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;`, set `let paused = startsPaused;` in place of `let paused = false;`, and pass `initialPaused: startsPaused` in the hooks object beside `onReset` and `onTogglePause`. No other change. `matchMedia` appears only in this browser entry module.
2. `js/app.js`, `mountApp` - replace `let paused = false;` with `let paused = hooks.initialPaused;` and, directly after the button lookups and before the click listeners, set `pauseButton.textContent = "Play";` when `paused` is true. `js/main.js` is the sole caller and always passes `initialPaused`, so `mountApp` reads it directly with no fallback. The click flip and `hooks.onTogglePause(paused)` call stay as they are. Reset still does not touch paused state.
3. `style.css:46-49` - generalize the focus selector from `button:focus-visible` to `button:focus-visible, select:focus-visible, input:focus-visible`. The outline values (`2px solid #a98ae0`, offset `2px`) stay exactly as they are. No layout rule changes: `.hud` wrapping and the stage rules already hold the page at phone width, and the acceptance proof below measures that claim.
4. `check.mjs` - add `import { readFileSync } from "node:fs";` at the top, and before the final `console.log("ok")` add one assertion block: read `index.html` with `readFileSync(new URL("./index.html", import.meta.url), "utf8")`, then run `html.matchAll(/<(button|select|input)\b([^>]*)>/g)` over opening tags only, so a void `<input>` and a `<select>` whose content begins with `<option>` cannot slip past. For each match, extract the accessible name as the `aria-label="..."` value matched by `/aria-label\s*=\s*"([^"]*)"/` on the attribute capture, trimmed. A `button` passes on a non-empty label value or on non-empty trimmed text between the end of its opening tag and the next `</button>`. A `select` or `input` passes only on a non-empty label value. Throw on the first control that passes on neither, and throw when the pattern finds no control at all, so a broken pattern cannot pass vacuously.

**Callers / wiring to update:**
- `js/main.js` passes `initialPaused` in the sole `mountApp` call. No other caller of `mountApp` or of the returned update function exists.
- `index.html`, `js/app.js` and `js/main.js` are also edited in parallel by other parts of the playground; those overlaps are resolved at merge.

**Config / schema / migrations:**
- None. The reduced-motion choice is an operating system setting read once at startup. Retained records: none.

**Touched files:**
<!-- touched-files:start -->
- `js/main.js` - changed: reduced-motion start state passed to the app.
- `js/app.js` - changed: initial paused state and its `Play` label at mount.
- `style.css` - changed: focus-visible rule generalized to every control element.
- `check.mjs` - changed: accessible-name assertion over `index.html`.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency or external asset. `node:fs` is a Node built-in used only by the headless check, never by product code.
- Absolute asset paths stay out. The `new URL("./index.html", import.meta.url)` read is relative to the check script itself.
- No panel grouping, control sizing, pressed-state styling or counter-size change in this phase; those belong to E4.
- No clipping or hidden overflow added to make the phone proof pass.
- Permanent comments never name a plan or a phase.

**Tests:**
- Adapt `check.mjs`: one accessible-name assertion block over `index.html`. Zero new test functions; the script has none and this phase adds none.
- Fast gate: `node check.mjs`, `node --check` once per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the page, a `js/` module and the stylesheet change. Desktop width 960 by 540 and phone width 390 by 844, under the `toy-physics-serve` lock, stopping only the server this session started, by its own PID.
- Slow gate: none.

**Acceptance test:**
- Executor: agent.
- Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py --port <port from AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock. At 960 by 540 and at 390 by 844, confirm: the counters move, the console carries no error, `document.documentElement.scrollWidth` does not exceed the viewport width, and the bounding boxes of the header counters and buttons overlap nothing.
- Focus proof at desktop width: Tab to the Pause button and then to the Reset button. Each shows the shifted focus ring at the moment it holds keyboard focus. Read the computed `outlineWidth` and `outlineColor` (`2px`, `rgb(169, 138, 224)`) for each.
- Reduced-motion proof: emulate `prefers-reduced-motion: reduce` in the browser, load the page, and confirm the tick counter stays at `0` while the Pause button reads `Play`. Activate `Play` and confirm the label returns to `Pause` and the tick counter advances. Load without emulation and confirm the tick counter advances from `0` with the button reading `Pause`.
- Save one screenshot at 960 by 540 and one at 390 by 844 and state what each shows.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] A reduced-motion start leaves the tick at `0` and the button reading `Play`; activating it resumes through the same Pause toggle.
- [ ] Every button, `select` and `input` in `index.html` has text or an `aria-label`, proven by `node check.mjs`.
- [ ] Tab focus shows the 2px `#a98ae0` outline on Pause and on Reset.
- [ ] At 390 by 844 the page shows no horizontal scroll and no overlapping header controls, proven by measurement, with screenshots at both widths.
- [ ] Named tests pass and the browser load carries zero console errors.
- [ ] Test budget respected (REPO-RULES section 3a); the receipt reports functions added and deleted.
- [ ] Safety commit on branch `plan-e` and a verification receipt.

**Exit:** every control names itself and shows its focus, a reduced-motion load starts paused with a `Play` button, and the page holds at phone width with no horizontal scroll and no overlap.
