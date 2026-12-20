## Phase E3 - Documentation and release polish

**Status:** active.
**Depends on:** E5 (done), E4r (done), E4 (done), E1 and E2 (done).
**Scope:** rewrite the repository-root `README.md` to present the playground and to state how to run the playground and its checks, linking the existing documentation page under `docs/`, and prove the page loads with zero console errors at desktop and phone width (items 66 and 69). The README follows `AGENT-INSTRUCTIONS/BUILDING/README-GUIDE.md` for its header, section order and elements, and `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` for its wording. This phase adds no feature, changes no code, stylesheet, page markup, test, configuration or `docs/requirements.md`, and does not write the documentation pages of item 67, which other plans own. The `SV` cleanup survey, `UT` user test and `REL` release are not part of this phase.
**Gate level:** standard - a README rewrite with no runtime behavior change, plus the browser-load proof E3 owns for item 69. The documentation-only fast gate, the required desktop and phone browser loads, and the server lock and cleanup prove the README and the clean load.

**Simplicity statement:** this phase edits `README.md` only. It adds no documentation checker, script, capture setup, screenshot, diagram, badge, logo, license file, CI configuration, dependency or test suite. The workspace has no brand asset, no license file, no CI, no published documentation address and no capture or checker tooling, so the README omits those header and footer parts and has no images. It deletes no existing file. The only browser work is the zero-console-error load at the two widths that item 69 requires, not the full layout and control measurements E2, E4 and E5 already proved.

**Current state (verified):**
- `README.md` - 10 lines: an H1 `# toy-physics`, one sentence describing the static playground, a fenced `sh` block with `python3 serve.py` and `node check.mjs`, and one sentence saying the printed URL opens the playground and `docs/requirements.md` states what the finished playground does. It has no centered header, Contents list, section headings, repository links or run results, and it links no repository path in Markdown link syntax.
- `serve.py` - `python3 serve.py [--port PORT]` serves the repository root on `127.0.0.1`, default port `8911`, and prints `http://127.0.0.1:<port>/`. It uses only the Python standard library `http.server` and `pathlib`.
- `check.mjs` - a Node.js headless check using `node:fs`; `node check.mjs` prints `ok` and exits 0 on success. It checks the seeded opening world, ids, outlines, grab pull, recorded events, fixed-tick clock batching and catch-up cap, rolling step mean, and control accessible names in `index.html`.
- `index.html` - the page holds `section.panel` with the readout counters `tick`, `step`, `fps`, `bodies`, `particles` and `constraints`, and the labelled groups `Tools`, `Toggles` with `Pause`, `Scenarios` with `Reset`, and `Camera`, beside `main.stage` holding `canvas#scene`. On this branch the `Tools` and `Camera` groups hold only their label, and no scenario or camera controls exist.
- `style.css` - the panel has surface `#1c1d2b` with `border-right: 1px solid #4a4c6b`; the body and canvas surface is `#232434`; the layout places the panel beside the canvas at desktop width and at phone width with `max-width: 600px` rules; controls carry pressed, hover, active and focus-visible states.
- `js/main.js`, `js/world.js`, `js/render.js`, `js/app.js` - `js/main.js` owns the frame loop and runtime state, `js/world.js` is the DOM-free fixed-tick world seeded by `SEED` (`1234`) with `FIXED_DT` `1/120` and `SUBSTEPS` `2`, `js/render.js` draws the floor, constraints, particles and bodies on the canvas, and `js/app.js` wires the counters and Pause and Reset controls and returns the app controller. The opening scene is a 10 by 6 cloth patch and three falling circles built from the seed. `prefers-reduced-motion: reduce` starts the page paused through the same Pause path the button uses.
- `docs/` - contains only `docs/requirements.md` (91 lines, requirements 1 to 71); no other documentation page, setup page, screenshot, diagram, brand asset, license file or CI file exists at the repository root.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/docs-pass.md` - records `None.` because no documentation page waits for the release.
- `AGENT-INSTRUCTIONS/LOCAL/docs-tools.md` - states that the playground has no documentation checker, charts, captures or published pages; the SVG render and `xmllint` commands apply to diagrams and a logo the repository does not have. `AGENT-INSTRUCTIONS/LOCAL/publish.md` states publishing is the user's push of `main` with GitHub Pages enabled and names no badges or addresses. `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` holds no accepted reference element.

**Read first (do not invent):**
- `AGENT-INSTRUCTIONS/BUILDING/README-GUIDE.md` - the header, Contents, section order, elements and omitted-section rules the rewritten README follows.
- `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - wording, links, headings, code fences and terminology for the README prose.
- `README.md` - the current 10-line content to rewrite.
- `docs/requirements.md` - items 66 and 69 and the requirement statements the README summarizes; the only documentation page under `docs/`.
- `serve.py`, `check.mjs`, `index.html`, `style.css`, `js/main.js`, `js/world.js`, `js/render.js`, `js/app.js` - the commands, visible page, controls, counters, layout and seeded scene the README states as present facts.
- `AGENT-INSTRUCTIONS/PLANS/plan-e/full-plan.md` - binding design rules and the E3 row; `AGENT-INSTRUCTIONS/PLANS/plan-e/phases/done/E5-finished-presentation-at-desktop-and-phone-width.md` and `E4r-controller-shape-resolution.md` - contracts the README statements and clean load must not contradict; `AGENT-INSTRUCTIONS/PLANS/plan-e/docs-pass.md` - records `None.` and stays `None.`.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/docs-tools.md`, `AGENT-INSTRUCTIONS/LOCAL/user-test.json`, `AGENT-INSTRUCTIONS/LOCAL/publish.md` and `AGENT-INSTRUCTIONS/LOCAL/documentation-pages.md` - gate commands, server port and lock, and documentation ownership.

**Build plan:**
1. `README.md` - rewrite the file to follow `AGENT-INSTRUCTIONS/BUILDING/README-GUIDE.md` with the applicable sections in this order and no inapplicable section left empty:
   - **Header:** a centered H1 `toy-physics` (`<h1 align="center">toy-physics</h1>`) followed by one centered sentence stating what the product is (`<p align="center">`) using the plain static soft-body and cloth and rigid-body physics playground description, then a horizontal rule `---`. Omit the logo block, deployment links and badges because no brand asset, published page address or CI/license/version source exists.
   - **Contents:** a bold `**Contents**` label and a list linking each top-level section by its heading slug: `#why-it-exists`, `#what-exists-in-the-project`, `#features`, `#tech-stack`, `#architecture`, `#data-and-limits`, `#run-your-own-copy`.
   - **Why it exists:** from the user's side, a playground that runs a seeded soft-body and rigid-body scene directly from plain files so it opens in a browser without a build step or dependencies, with a fixed-tick simulation, readable counters and controls that hold at desktop and phone width.
   - **What exists in the project:** one line per part the repository holds: `index.html` (page markup), `style.css` (layout and control styling), `js/` (the simulation, drawing and interface modules), `serve.py` (local static server), `check.mjs` (headless check) and `docs/requirements.md` linked as `/docs/requirements.md` (the playground's requirements). Link `/docs/requirements.md` here, and link `/js/` and `/docs/` in the Repository layout subsection below.
   - **Features:** one H3 subsection per present feature, each a short paragraph stating why it exists and what it does, with no screenshot because the workspace has no capture setup:
     - the seeded scene: the opening 10 by 6 cloth patch and three falling circles built from seed `1234`, drawn on the canvas and moved by fixed 1/120 s ticks with gravity, damping and cloth constraints, kept inside the floor and side walls;
     - fixed ticks and readout counters: the frame loop advances fixed ticks from elapsed time with catch-up capped at 5 ticks per frame, and the readout shows tick, mean step time in milliseconds, frame rate, bodies, particles and constraints;
     - panel controls and responsive layout: the grouped labelled panel beside the canvas with the `Readout`, `Tools`, `Toggles`, `Scenarios` and `Camera` sections, `Pause` and `Reset` buttons, and pressed, hover, active and focus states, holding at desktop and phone width;
     - accessibility: every control has an accessible name and a visible focus outline, and `prefers-reduced-motion: reduce` starts the playground paused through the `Pause` button state.
     Do not describe tools, toggles, scenarios, camera controls, saving, replay or a stress preset as present behavior, because this branch has none of them. Link `/docs/requirements.md` once, not under each feature.
   - **Tech stack:** a table with a header row naming the layer, technology and role: page markup and styling in HTML and CSS with no build step; the simulation and interface as browser ECMAScript modules with no dependencies; the local server in Python 3 standard library (`http.server`); the headless check with Node.js (`node:fs`). Name no version number, because the repository declares none.
   - **Architecture:** a paragraph stating which module owns each behavior: `js/main.js` owns the frame loop and runtime state, `js/world.js` is the DOM-free fixed-tick world, `js/render.js` draws the world on the canvas, `js/app.js` wires the counters and controls and returns the app controller, `index.html` holds the page structure and `style.css` holds the layout and presentation. Then a `### Repository layout` subsection listing the top-level source folders, each linked: `/js/` (the simulation, drawing and interface modules) and `/docs/` (the playground's requirements), and one line naming the root files `index.html`, `style.css`, `serve.py` and `check.mjs`. No architecture diagram exists because the repository is small.
   - **Data and limits:** the page runs from plain files with no backend, network play or external assets, simulation state lives in the page and is rebuilt from the seed on load and on Reset, all randomness comes from the one seeded generator in `js/rng.js`, fixed ticks make the simulation deterministic from the seed, and the scene stays inside the canvas floor and side walls.
   - **Run your own copy:** a requirements list (Python 3 for the server, Node.js for the headless check, a modern browser), then numbered steps, each command in a `bash` code fence without a prompt and each with its visible result:
     1. Run `python3 serve.py`. The server prints `http://127.0.0.1:8911/` (the optional `--port PORT` argument binds `127.0.0.1` on another port).
     2. Open the printed URL in a browser. The canvas shows the seeded cloth patch and falling circles and the readout counters advance.
     3. Run `node check.mjs`. The command prints `ok` and exits 0 when the headless checks pass.
     No setup page exists, so add no setup link.
   - Omit License and any Independent project section because the repository holds no license file and presents no third-party data or organizations. Omit images and diagrams.
2. Prose rules for every line of `README.md`: plain present-tense English, no history or future, no plan or phase names, no item numbers, no "we/our/us", no dashes as punctuation, no semicolons, no filler or praise words, every link target root-relative starting with `/` and existing in this tree, every code fence tagged, and every claim confirmed in the source files listed above.
3. `README.md` closing report - the implementer's closing report follows `AGENT-INSTRUCTIONS/BUILDING/README-GUIDE.md`: it lists the sections written or changed, every place the README departs from `DOCUMENTATION-STYLE-GUIDE.md` with its reason, and any open questions. It states that the whole README is presented to the user for review before approval, and it does not record user approval that has not happened.
4. `docs/` - no page changed or created. `docs/requirements.md` stays unchanged because item 68 is checked after the final merge, and item 67 pages belong to other plans. `AGENT-INSTRUCTIONS/PLANS/plan-e/docs-pass.md` stays `None.`.
5. No edit to `index.html`, `style.css`, `js/`, `check.mjs`, `serve.py`, `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` or any test file.

**Callers / wiring to update:**
- None. `README.md` is read by repository visitors and has no code consumer. `index.html` keeps `link rel="stylesheet" href="./style.css"` and `script type="module" src="./js/main.js"`; `serve.py` serves the root and prints the URL unchanged; `check.mjs` reads `index.html` unchanged.
- The README links `/docs/requirements.md`, `/js/` and `/docs/`; each target exists on this branch. Do not link any other docs page, because the item 67 pages are not on this branch.
- No import, export, signature, route, config key or migration changes.

**Config / schema / migrations:**
- None. No record is retained, saved or stored, and no retained record has a consumer/owner to name.

**Touched files:**
<!-- touched-files:start -->
- `README.md` - changed: rewritten as the product README with the header, Contents, Why it exists, What exists in the project, Features, Tech stack, Architecture, Data and limits and Run your own copy sections, linking `/docs/requirements.md`, `/js/` and `/docs/`.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Rewrite `README.md` only. Do not edit `index.html`, `style.css`, any `js/` file, `check.mjs`, `serve.py`, `docs/requirements.md`, any test, `AGENT-INSTRUCTIONS/LOCAL/ui-reference.md` or any plan file. Do not add a checker, script, capture setup, screenshot, diagram, badge, logo, license file, CI configuration or dependency.
- Write present facts verified in the current source. Do not claim tools, toggles, scenarios, camera controls, saving, replay, a stress preset or any feature absent from this branch. Do not describe absent features or what the system lacks.
- No plan or phase ids, no item numbers, no history or future wording, no author or date stamps, no "we/our/us", no dashes as punctuation, no semicolons, and no em dash or en dash. Use American English spelling.
- Every repository link starts with `/` and points to an existing target (`/docs/requirements.md`, `/js/`, `/docs/`). Every code fence has a language tag. No link to `AGENTS.md` or `AGENT-INSTRUCTIONS/`.
- The zero-console-error browser check starts the server only on the `AGENT-INSTRUCTIONS/LOCAL/user-test.json` port `8912` while holding the `toy-physics-serve` lock, starts `serve.py` with its own captured PID, stops only that PID, confirms the port no longer listens and releases the lock. Never kill by port or process name.
- Add no new test function (REPO-RULES §3a). No timing assertion or performance claim in the README beyond what the counter labels state.
- No build step, backend, dependency, external asset or absolute path. No accepted reference entry added.

**Tests:**
- New/changed/deleted: none. `check.mjs` stays unchanged; zero test functions added and zero deleted. The README is not covered by an automated check, and `AGENT-INSTRUCTIONS/LOCAL/docs-tools.md` states that the playground has no documentation checker.
- Fast gate: documentation-only change, so re-read `README.md` in full against `README-GUIDE.md` and `DOCUMENTATION-STYLE-GUIDE.md` and confirm every link target exists and every command and symbol matches source, then run `git diff --check` and confirm exit 0. No `node check.mjs`, `node --check` or `py_compile` is required because no code file changed.
- Conditional gates: browser load is required by E3's item 69 exit, not by the conditional gate table (the page, `js/`, stylesheet and server are unchanged). Serve the root on the `base_url` port `8912` from `AGENT-INSTRUCTIONS/LOCAL/user-test.json` under the `toy-physics-serve` lock with the server's own captured PID, open the page at 960 by 540 and at 390 by 844, confirm zero console errors at both widths, stop only the server started for this check with its captured PID, confirm the port no longer listens and release the lock. No screenshots or layout measurements belong to this phase.
- Slow gate (>2 minutes): none.

**Acceptance test:**
- **Executor:** agent.
- 1. Re-read `README.md` and confirm the applicable README-GUIDE sections appear in order with a centered `toy-physics` heading and summary sentence, a `---` rule, `**Contents**` linking every top-level section, `Why it exists`, `What exists in the project`, `Features`, `Tech stack` table, `Architecture` with `Repository layout`, `Data and limits` and `Run your own copy`; confirm omitted are logo, deployment links, badges, images, diagram, license and standing.
- 2. Confirm every README claim matches its source: `python3 serve.py [--port PORT]` binds `127.0.0.1` and default `8911` and prints `http://127.0.0.1:<port>/`; `node check.mjs` prints `ok` and exits 0; the readout counters, `Pause` and `Reset`, group order `Readout`, `Tools`, `Toggles`, `Scenarios`, `Camera`, seed `1234`, `FIXED_DT` `1/120`, `SUBSTEPS` `2`, catch-up cap 5, fixed panel and canvas surfaces and reduced-motion pause match `serve.py`, `check.mjs`, `index.html`, `style.css`, `js/main.js`, `js/world.js`, `js/render.js` and `js/app.js`.
- 3. Confirm the link targets `/docs/requirements.md`, `/js/` and `/docs/` exist, no link points to a missing file or to `AGENTS.md` or `AGENT-INSTRUCTIONS/`, and every code fence has a language tag. Check the wording for no plan or phase names, item numbers, history or future words, dashes as punctuation, semicolons and first-person words.
- 4. Run `git diff --check` and confirm exit 0. Confirm `git diff --name-only` over the phase lists only `README.md`.
- 5. Serve the root on port `8912` under the `toy-physics-serve` lock with `serve.py` started using its own captured PID. Open the page at 960 by 540 and at 390 by 844 and confirm zero console errors at both widths. Stop only that server PID, confirm port `8912` no longer listens with `ss -ltn` or a failing `curl`, and release the lock.
- 6. Confirm the implementer's closing report lists the sections written or changed, every departure from `DOCUMENTATION-STYLE-GUIDE.md` with its reason and any open questions, and states that the user reviews the whole README before approval without recording an approval that has not happened.

**Completion checklist (gate):**
- [ ] Gate level requirements from `PLAN-PHASE-DETAILING.md` §3a are satisfied; standard level met with the documentation-only fast gate and the required browser load.
- [ ] `README.md` follows `README-GUIDE.md` with the applicable header, Contents and sections in order, omits inapplicable sections and elements, and is worded per `DOCUMENTATION-STYLE-GUIDE.md` with verified present facts.
- [ ] `README.md` presents the product, states how to run the playground and its checks with commands and visible results, and links `/docs/requirements.md`, `/js/` and `/docs/`; every link target exists.
- [ ] The page loads with zero console errors at 960 by 540 and 390 by 844, the server started for that check stopped with its captured PID, port `8912` no longer listens and the `toy-physics-serve` lock is released.
- [ ] The closing report lists the sections written or changed, every `DOCUMENTATION-STYLE-GUIDE.md` departure with its reason and any open questions, and states that the user reviews the whole README before approval without recording unperformed approval.
- [ ] Only `README.md` changed; no code, stylesheet, markup, test, config, `docs/requirements.md`, `ui-reference.md` or plan file changed; zero test functions added or deleted (`check.mjs` unchanged).
- [ ] `git diff --check` exits 0; no slow gate is required and none ran.
- [ ] Safety commit on branch `plan-e` and a revision-bound verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E3-documentation-and-release-polish.md` and flip the `E3` row in `full-plan.md` to `done`.
- [ ] The next row after `E3` is the `SV` cleanup survey, which has no phase document; report the phase complete and the plan ready for the cleanup survey rather than promoting or detailing a phase document.

**Exit:** `README.md` presents the playground and states how to run the playground and its checks, links the existing documentation page under `docs/`, follows the root README guide and documentation style guide with only verified present facts, and the page loads with zero console errors at 960 by 540 and 390 by 844, with the E5 presentation, E4 panel, E2 accessibility and reduced-motion, and E1 clock and counter contracts intact.
