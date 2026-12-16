## Phase E5 - Finished presentation at desktop and phone width

**Status:** active.
**Depends on:** E4 (done, `phases/done/E4-grouped-panel-and-visible-control-states.md`).
**Scope:** the visible-presentation finish for this tree at 960 by 540 and at 390 by 844: every plain control reads as a control against the panel it sits in, controls visibly respond to hover and press, and the grouped panel and canvas scene hold with no clipping, overlap or horizontal scroll at both widths. This phase changes presentation only. Item 71 named in the plan text does not exist in this tree (`docs/requirements.md` ends at item 70), so no item 71 clause is implemented here; the presentation clauses this plan owns are items 35, 38, 62, 64 and 65 as already built by E2 and E4.
**Gate level:** standard - presentation-only styling in `style.css` with no behavior, state, config or markup change; the fast gate plus the browser load gate at both widths bound the risk.
**Simplicity statement:** this phase recolours the plain button face and adds hover and pressed feedback by element selector, and proves the result by measurement and screenshots. It deliberately does not redesign the page, add a theme, add animation, restyle the canvas scene, or touch any JavaScript: the scene colours and layout built by E2 and E4 already read clearly, and a redesign is user-owned taste, not a defect fix. No new test function, no new check block and no new `docs/` page is justified: `check.mjs` already proves the labelled groups and accessible names, and this phase changes no behavior those checks describe.

**Current state (verified):**
- `style.css:20-28` - `.hud` is the panel region: wrapping flex row, `background:#2e3045`, `border-bottom:1px solid #4a4c6b`, `padding:10px 14px`, `gap:8px 16px`.
- `style.css:58-67` - the plain `button` face is `background:#2e3045`, byte-identical to the `.hud` background directly behind it. A plain button therefore reads against the panel only through its 1 px `#4a4c6b` border; its face and the panel behind it are the same colour. This is the one measured presentation defect this phase fixes.
- `style.css:69-73` - `button[aria-pressed="true"], select[aria-pressed="true"], input[aria-pressed="true"]` shows `background:#a98ae0; border-color:#a98ae0; color:#232434`. The pressed Pause state from E4 must keep this look; hover and active feedback must never override it.
- `style.css:75-78` - `button:focus-visible, select:focus-visible, input:focus-visible` carries `outline:2px solid #a98ae0; outline-offset:2px`. No `:hover`, `:active` or `transition` rule exists anywhere in `style.css`, `index.html` or `js/` (verified by grep): a pointer user gets no response from a control until the click lands.
- `style.css:30-52` - `.panel-group` is a wrapping flex row with `gap:8px`; `.panel-group + .panel-group` has the left border separation; `.panel-group-label` is 12 px, 600 weight, `white-space:nowrap`; `.counter` is 15 px with `white-space:nowrap` and `tabular-nums` outputs.
- `index.html:10-25` - the panel holds the Counters group (six counters) and the Playback group (Pause, Reset), each a labelled `section.panel-group` with a visible `h2` label, per the E4 frozen contract. `js/render.js:4-32` draws the floor, constraints, particles and bodies on the canvas; this phase does not change it.
- No reference element is accepted yet (`AGENT-INSTRUCTIONS/LOCAL/ui-reference.md`): the existing button colours, the `#a98ae0` accent and the focus outline are the reference styling, as E4 recorded.

**Read first (do not invent):**
- `docs/requirements.md` items 35, 38, 62, 64 and 65.
- `style.css`, `index.html`, `js/app.js` and `js/render.js` - the rules and lines above.
- `phases/done/E4-grouped-panel-and-visible-control-states.md` - the frozen panel contract this phase must not break.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`.

**Build plan:**

1. `style.css` - three presentation changes, all by element and attribute selector, no markup or JavaScript change:
   - Plain button face: change the `button` rule `background:#2e3045` to `background:#232434`. The plain face then matches the page background colour and reads as a raised control against the `#2e3045` panel behind it, separated by the existing 1 px `#4a4c6b` border. Every other declaration in the `button` rule stays byte-identical (`font:inherit`, `min-height:40px`, `padding:6px 14px`, border, radius, `color:#ececf2`, `cursor:pointer`).
   - Hover feedback: add one rule after the `button` rule: `button:hover, select:hover, input:hover { background:#4a4c6b; }`. The hover face is the border colour the plain button already carries, one step lighter than the new plain face, so a hovered control visibly responds without a new colour entering the palette.
   - Active feedback: add one rule after the hover rule: `button:active, select:active, input:active { background:#a98ae0; color:#232434; }`, the same accent face the pressed state uses, so a press reads at once.
   - Order is load-bearing and must stay as written: the plain `button` rule, then `:hover`, then `:active`, then the existing `[aria-pressed="true"]` rule, then the existing `:focus-visible` rule. The `[aria-pressed="true"]` rule comes after `:hover` and `:active` with equal or higher specificity (attribute selector over pseudo-class), so a pressed Pause button keeps its accent face while hovered or pressed and never falls back to the hover grey. Do not move, merge or reorder these rules.
   - No other stylesheet change: no `@media` rule, no spacing, font, layout or canvas change. If the browser proof in step 3 measures a defect outside the plain face and its feedback, stop and report it instead of restyling beyond this step.

2. Browser proof (Acceptance test below), at desktop width 960 by 540 and at phone width 390 by 844, including one screenshot at each width saved to `/tmp/opencode/e5-desktop.png` and `/tmp/opencode/e5-phone.png`. The screenshots are proof artifacts for the receipt, not product files; nothing under the repository root is added for them.

**Callers / wiring:**
- None. `js/main.js` and `js/app.js` are unchanged; `mountApp(document, hooks)`, its `aria-pressed` wiring from E4 and the reduced-motion start are untouched. No caller of the button rules exists outside `style.css`.
- Selector-based rules apply to controls added later, in this tree and at merge, per the plan binding rule. Never name a control id in a selector.

**Config / schema / migrations:**
- None. Nothing is stored.

**Touched files:**
<!-- touched-files:start -->
- `style.css` - changed: plain button face `#2e3045` to `#232434`, one `:hover` rule, one `:active` rule, in the load-bearing order with the existing pressed and focus rules.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency, external asset or absolute path.
- Style by element and attribute selector only. Never name a control id, a group name or a future control in a selector.
- Do not restyle the canvas scene, the panel layout, the counters or the group labels. A defect found there is reported, not fixed, in this phase.
- Do not change any behavior: Pause and Reset wiring, the `aria-pressed` state, the reduced-motion start and every counter stay as E4 left them.
- Do not add a transition or animation: no element in this tree animates its appearance, and motion parity means the new feedback appears at once like the existing pressed face.
- Permanent comments never name a plan or a phase.

**Tests:**
- No new test function and no `check.mjs` change. This phase changes no behavior the headless checks describe; adding a stylesheet-text check would assert on the implementation, not on behavior (REPO-RULES section 3a).
- Fast gate: `node check.mjs`, `node --check` per `js/` file, `python3 -m py_compile serve.py`, `git diff --check`.
- Conditional gate: browser load, because the stylesheet changes.
- Docs: no `docs/` page and no `README.md` change. No behavior or visible wording changes; items 64 and 65 text already describes the finished presentation.

**Acceptance test:**
- Executor: agent. Run `node check.mjs` and confirm it prints `ok`.
- Serve the root with `python3 serve.py --port <port in AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock, stopping only the server this session started, by its PID. If that port is bound by a server this session did not start, leave it untouched and serve on a free port under the lock instead.
- At desktop width 960 by 540: confirm the tick counter advances, zero console errors, both group labels ("Counters" and "Playback") are visible, and the computed plain button background differs from the computed `.hud` background. Hover the Reset button and confirm its computed background changes from the plain face; press and hold it and confirm the background changes again. Click Pause and confirm `aria-pressed="true"`, the accent background `#a98ae0`, the label "Play" and stopped ticks; hover the pressed Pause button and confirm it keeps the accent background, not the hover grey; click again and confirm the plain face, "Pause" and advancing ticks. Save `/tmp/opencode/e5-desktop.png`.
- At phone width 390 by 844: confirm `document.documentElement.scrollWidth` does not exceed the viewport width, no counter or group label is clipped or wraps, header controls do not overlap, buttons measure at least 40 px tall with at least 8 px gaps, the tick counter advances and the console carries no error. Save `/tmp/opencode/e5-phone.png`.
- Confirm both screenshots exist and state what each shows in the receipt.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `node check.mjs` prints `ok`; fast gate commands pass.
- [ ] The plain button face differs from the panel background behind it at desktop width, measured computed styles.
- [ ] Hover and active feedback change the computed background of a plain control; a pressed control keeps the accent face under hover.
- [ ] The E4 pressed cycle still holds: click Pause shows `aria-pressed="true"`, "Play" and stopped ticks; click again restores "Pause" and advancing ticks; Reset carries no `aria-pressed`.
- [ ] No clipping, wrapping, overlap or horizontal scroll at phone width; buttons at least 40 px tall with at least 8 px gaps.
- [ ] Desktop and phone screenshots saved and named in the receipt.
- [ ] Safety commit on branch `plan-e` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E5-<title>.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** the plain controls read as controls against the panel, hover and press give visible feedback without disturbing the pressed state, and the grouped panel and canvas hold at desktop and phone width with screenshot proof at both widths.
