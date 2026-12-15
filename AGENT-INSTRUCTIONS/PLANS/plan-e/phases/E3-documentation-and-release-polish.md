## Phase E3 - Documentation and release polish

**Status:** active.
**Depends on:** E5 (`phases/done/E5-finished-presentation-at-desktop-and-phone-width.md`), which froze the finished presentation at desktop and phone width and kept the two acceptance screenshots in the plan folder `findings/` directory.
**Scope:** `README.md` presenting the playground on this branch and stating how to run the playground and its check (requirements item 66), linking the documentation pages under `docs/`, plus a clean page load with zero console errors at desktop width and at phone width (item 69). No page, script, stylesheet, simulation or documentation page under `docs/` changes.
**Gate level:** standard, as the `full-plan.md` row declares. The change is prose only, but the phase owns the item 69 browser proof at both widths, so the browser load gate runs on the unchanged page code.
**Simplicity statement:** this phase handles only the root README and the item 69 load proof. It adds no screenshot, logo, badge, license section or architecture diagram, because the repository holds none of those assets and a small repository needs none. It does not describe behaviour beyond what this branch renders, and it writes no `docs/` page: `docs/requirements.md` is the only page under `docs/` on this branch and its item 66 and item 69 statements gain no correction from this phase. A README claim that source does not support is deleted from the text in step 1, not hedged.

**Current state (verified):**
- `README.md:1-10` - title, one summary sentence, the two run commands in one fence, and one closing sentence naming `docs/requirements.md`. It states no controls, counters, layout, checks output or repository contents, so item 66 presentation work remains.
- `docs/requirements.md:86` - item 66: "`README.md` presents the product and states how to run the playground and its checks." `docs/requirements.md:89` - item 69: "The page loads with zero console errors in a desktop browser and in a phone-size browser viewport." `docs/` holds only `requirements.md` on this branch.
- `serve.py:13-19` - `python3 serve.py` binds `127.0.0.1` on port `8911` by default, accepts `--port PORT`, and prints `http://127.0.0.1:<port>/` with flushing. It imports only the Python standard library.
- `check.mjs:108` - `node check.mjs` prints `ok` and takes no argument. `AGENT-INSTRUCTIONS/LOCAL/gates.md:16` - documentation-only changes require a changed-file reread plus `git diff --check`.
- `index.html:11-24` - the readout group shows tick, step ms, fps, bodies, particles and constraints counters, and the Simulation group holds Pause and Reset. `js/app.js:1` - "HUD counters and Pause and Reset button wiring." `js/main.js:1` - "Fixed step frame loop and entry point for the playground page." `js/world.js:1` - "The DOM free fixed step world and its step loop." `js/render.js` draws the world on the canvas. The `js/` directory holds exactly `app.js`, `bodies.js`, `clock.js`, `cloth.js`, `main.js`, `render.js`, `rng.js`, `vec2.js` and `world.js`, which is the list step 1 carries.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json:3` - `base_url` is `http://127.0.0.1:8912/`, so the browser proof serves on port `8912`. `AGENT-INSTRUCTIONS/LOCAL/gates.md:31` - take the `toy-physics-serve` lock before starting the server and stop only the server this session started, by its own PID.
- No logo, badge, license file or screenshot asset exists at the repository root or under `docs/`, so the README header carries none of them. `AGENT-INSTRUCTIONS/LOCAL/documentation-pages.md:1` names the documentation set as `README.md` and `docs/requirements.md` plus the pages product plans add, and names no glossary. `AGENT-INSTRUCTIONS/LOCAL/publish.md` is the README guide source for a public repository address and badges.

**Read first (do not invent):**
- `README.md`, `docs/requirements.md` items 64 to 66 and 69, `serve.py`, `check.mjs`, `index.html` and `style.css` - the run commands, the visible controls and the claims step 1 states.
- `AGENT-INSTRUCTIONS/BUILDING/README-GUIDE.md` and `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md` - the README structure and the prose rules. Before writing, run `AGENT-INSTRUCTIONS/TOOLS/humanized README.md` and leave any humanized paragraph wording alone unless its content is stale.
- `AGENT-INSTRUCTIONS/LOCAL/documentation-pages.md` and `AGENT-INSTRUCTIONS/LOCAL/publish.md` - the documentation set, the glossary source and the public repository source the README guide names. The documentation-pages file names no glossary, so step 1 introduces no glossary term.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json` - the documentation gate, the browser load gate and the proof port.

**Build plan:**
1. `README.md` - replace the whole file with the text in the block below, verbatim except for the fences already shown. Headings, order and links stay as written. The contents links use heading slugs from the same file, and the documentation link uses the repository root path `/docs/requirements.md`, the form `DOCUMENTATION-STYLE-GUIDE.md` and `README-GUIDE.md` require for a link to a repository file. That link sits in README prose rendered by a repository viewer. It is not a page asset: `index.html` loads `./style.css` and `./js/main.js` by relative path, and the hosted sub-path sentence in the text speaks only of those page assets. README guide departures, each forced by an absent asset or a section with nothing to state on this branch and each to be listed in the implementer closing report: no logo (no brand asset exists), no badge block (no CI, license or version source exists), the Why it exists, Features, Tech stack, Architecture, Data and limits and License sections are left out rather than left empty (`README-GUIDE.md` permits that), with their subjects folded into the run sections, What the page shows and Repository layout, and no screenshot or diagram (the repository is small and the E5 acceptance screenshots stay in the plan folder), the section order and titles differ from the guide order (the run sections come first, What the page shows stands for Features, and Repository layout is a top level section rather than a subsection of Architecture), and the centred HTML header departs from `DOCUMENTATION-STYLE-GUIDE.md` plain Markdown rule as `README-GUIDE.md` itself requires the HTML header. The header keeps the centred summary sentence, the Contents list and the horizontal rule the guide requires.
2. No other file changes. `index.html`, `style.css`, every file under `js/`, `serve.py`, `check.mjs` and every page under `docs/` stay untouched. No asset is created under `docs/assets/` or the repository root.

```markdown
<div align="center">

# toy-physics

A static soft-body, cloth and rigid-body physics playground that runs as plain files from the repository root.

</div>

---

**Contents**

- [Run the playground](#run-the-playground)
- [Run the check](#run-the-check)
- [What the page shows](#what-the-page-shows)
- [Repository layout](#repository-layout)
- [Documentation](#documentation)

## Run the playground

Requirements: Python 3 for the local server, and a browser that loads ES modules from a local server.

1. Run `python3 serve.py` from the repository root. The server prints a URL on `127.0.0.1` port `8911`, and `--port PORT` selects another port.
2. Open the printed URL in a browser. The playground loads the opening scene on the canvas beside the control panel, and the counters in the panel start counting.

The server uses only the Python standard library and serves the files at the repository root. The page loads its stylesheet and its scripts by relative paths, so the same files run from a local folder and from a hosted sub-path.

## Run the check

Requirements: Node.js.

Run `node check.mjs` from the repository root. The check prints `ok` and exits with status 0 when the opening world replays to identical positions, the fixed tick clock gives identical ticks under two elapsed time batchings, and every control in `index.html` carries an accessible name.

## What the page shows

The canvas draws the floor, a cloth patch with its particles and constraints, and falling circular bodies over a floor bounce. The side panel groups the readout and the simulation controls. The readout shows the tick count, the mean step time in milliseconds, the frame rate, and the body, particle and constraint counts. Pause toggles the simulation between running and stopped, with the pressed state visible on the button, and Reset rebuilds the opening scene. A browser with `prefers-reduced-motion: reduce` loads the page in the stopped state. The layout holds at phone width with the panel beside a wider canvas and no horizontal scroll.

An unpressed control lightens on hover, and a pressed Pause button keeps its pressed background while hovered. Counter text stays at 12 px or larger, and every control is at least 40 px tall with at least 8 px between controls in a group.

## Repository layout

- `index.html` holds the canvas, the counter readout and the panel groups.
- `style.css` holds the page layout and the control styling.
- `serve.py` serves the repository root from a local static server.
- `check.mjs` runs the headless deterministic check in Node.js.
- `js/main.js` holds the fixed step frame loop and the page entry point.
- `js/app.js` holds the counter updates and the Pause and Reset wiring.
- `js/render.js` draws the world state on the canvas.
- `js/world.js` holds the DOM free fixed step world and step loop.
- `js/clock.js` holds fixed tick advancement and step timing statistics.
- `js/cloth.js` holds cloth patches and constraint solving.
- `js/bodies.js` holds falling circle bodies and the floor bounce.
- `js/rng.js` holds the one seeded generator for the simulation.
- `js/vec2.js` holds pure two dimensional vector helpers.
- `docs/requirements.md` states what the finished playground does.

## Documentation

[Requirements](/docs/requirements.md) states the behaviour of the finished playground, item by item.
```

**Callers / wiring to update:**
- None. Prose in `README.md` has no caller in code, and no code reads `README.md`. The contents links target headings in the same file, listed in step 1.

**Config / schema / migrations:**
- None. Retained records: none. The browser proof screenshots are viewed during acceptance and not retained, because the E5 screenshots in the plan folder `findings/` directory already record both widths on unchanged page code.

**Touched files:**
<!-- touched-files:start -->
- `README.md` - changed: product presentation, run and check instructions, page description, repository layout list and a link to `docs/requirements.md`, replacing the 10 line starter text.
- Adds: nothing
<!-- touched-files:end -->

**Rules / MUST NOT:**
- No build step, backend, dependency or external asset. Page assets stay on relative paths in `index.html`. The one root-relative link in the README is the documentation link `/docs/requirements.md` required by the style and README guides, and it names a repository file in prose, not a page asset.
- No behaviour claim the branch does not render: the README describes the counters, Pause, Reset, the reduced-motion start, hover and pressed states, and the layout pinned in step 1, and nothing beyond them.
- No `docs/` page is created, updated or deleted, and no screenshot, logo, badge or license file is added to the repository.
- README prose follows `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`: no dashes as punctuation, no semicolons, no first person, no history words that imply a before or an after, and digits for values with units.
- Permanent prose never names a plan or a phase.

**Tests:**
- New/changed/deleted: none. Zero new test functions: `check.mjs` keeps its deterministic replay, clock and accessible-name assertions unchanged, and a README text check would assert wording rather than behaviour.
- Fast gate for this documentation-only change: reread `README.md` after writing it, run `node check.mjs`, and run `git diff --check`. The node check proves the page code the README names still passes, and `git diff --check` covers the edited file.
- Conditional gate: browser load, only for the item 69 proof in the acceptance test. No `js/` file, stylesheet or server changes, so no other conditional gate runs.
- Slow gate: none.

**Acceptance test:**
- Executor: agent.
- Reread the written `README.md` against `serve.py`, `check.mjs`, `index.html` and `style.css`. Confirm each command, port, counter, control and layout claim matches source, confirm each contents slug matches a heading in the file, and confirm the documentation link resolves to `docs/requirements.md`. Run the documentation style self-check searches on `README.md` for em and en dashes, spaced and double hyphens as punctuation, semicolons, first person pronouns, backstory words and filler words, and fix every hit that is prose. List every departure named in step 1 from both `README-GUIDE.md` and `DOCUMENTATION-STYLE-GUIDE.md` in the receipt.
- Run `node check.mjs` and confirm it prints `ok`. Run `git diff --check` and confirm it reports nothing.
- Serve the root with `python3 serve.py --port 8912` under the `toy-physics-serve` lock, stopping only the server this session started, by its own PID. At 960 by 540 and at 390 by 844, open the page, confirm the counters move, confirm zero console errors, and view a screenshot at each width. Confirm the README run steps reproduce this load: the printed URL opens the playground and the canvas shows the scene beside the panel.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `README.md` matches step 1 verbatim and presents the product, the run steps, the check command and its output, the visible page behaviour and the repository layout, with a working link to `/docs/requirements.md`.
- [ ] Every README claim was verified against `serve.py`, `check.mjs`, `index.html` and `style.css` in the reread.
- [ ] `node check.mjs` prints `ok` and `git diff --check` reports nothing.
- [ ] The page loads with zero console errors at 960 by 540 and at 390 by 844, with counters moving and the scene visible beside the panel at both widths.
- [ ] No file outside `README.md` changed, and no asset was added.
- [ ] Test budget respected (REPO-RULES section 3a); the receipt reports functions added and deleted.
- [ ] Safety commit on branch `plan-e` and a verification receipt.

**Exit:** a reader landing on the repository root reads what the playground is, runs it from the README steps, runs its check, and follows the link to the requirements, and the page loads clean at desktop and phone width.
