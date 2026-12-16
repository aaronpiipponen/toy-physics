## Phase E3 - Documentation and release polish

**Status:** active.
**Depends on:** E5 (done, `phases/done/E5-finished-presentation-at-desktop-and-phone-width.md`).
**Scope:** rewrite `README.md` so it presents the playground in this tree, states how to run the playground and its headless check, and links the one documentation page under `docs/` (item 66); then prove the page loads with zero console errors at desktop and phone width (item 69). No code, markup, stylesheet or `docs/` page changes.
**Gate level:** standard, as the plan row declares. The change is documentation only and changes no runtime behavior, so the proof is a changed-file reread, `git diff --check`, `node check.mjs`, and the browser load gate at both widths for item 69.
**Simplicity statement:** this phase writes one short `README.md` in the exact structure below, with no logo, badge, license section, screenshot or architecture diagram, because none of those assets or files exists in this repository and the guide leaves an inapplicable section out. It adds no `docs/` page, no test function and no checker, and it describes only controls and counters present in `index.html` on this branch, even though `docs/requirements.md` also states requirements for controls this tree does not have.

**Current state (verified):**
- `README.md:1-10` - the title, a one-sentence summary, the two commands `python3 serve.py` and `node check.mjs` in one fence, and a closing sentence naming `docs/requirements.md`. It names no counter, no control and no port, and it does not present what the page shows.
- `docs/` holds exactly one file, `docs/requirements.md`, item 66 at line 86 ("`README.md` presents the product and states how to run the playground and its checks") and item 69 at line 89 ("The page loads with zero console errors in a desktop browser and in a phone-size browser viewport").
- `serve.py` - `main()` parses `--port` with default `8911`, binds `127.0.0.1`, serves the directory holding the script, and prints `http://127.0.0.1:<port>/` with `flush=True` before serving.
- `index.html:9-25` - the header holds six counters (`tick`, `step` in ms, `fps`, `bodies`, `particles`, `constraints`) and the Pause and Reset buttons in the Counters and Playback groups.
- `js/app.js:7-36` - `mountApp(document, hooks)` wires Pause to toggle the paused flag, swap the label between "Pause" and "Play", set `aria-pressed`, and call `hooks.onTogglePause`; Reset calls `hooks.onReset`.
- `js/main.js:17-29` - the world starts from `createWorld(SEED, ...)`; Reset rebuilds it from `SEED` through `onReset`; `matchMedia("(prefers-reduced-motion: reduce)")` sets the start-paused state passed to `mountApp`.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md` and `AGENT-INSTRUCTIONS/LOCAL/user-test.json:3` - the configured server port is 8911 (`base_url` `http://127.0.0.1:8911/`), and the browser load gate serves the root with `python3 serve.py --port <port>` under the `toy-physics-serve` lock.
- No `LICENSE` file, logo asset, CI configuration or screenshot directory exists at the repository root or under `docs/` (verified by listing `docs/` and the root), so the README header carries no logo, badge or license line.

**Read first (do not invent):**
- `README.md`, `docs/requirements.md` items 66 and 69, `serve.py`, `index.html`, `js/main.js`, `js/app.js` and `js/clock.js` header comments.
- `phases/done/E4-grouped-panel-and-visible-control-states.md` and `phases/done/E5-finished-presentation-at-desktop-and-phone-width.md` for the panel and control facts the README states.
- `AGENT-INSTRUCTIONS/LOCAL/gates.md`, `AGENT-INSTRUCTIONS/LOCAL/repo-rules-domain.md`, `AGENT-INSTRUCTIONS/BUILDING/README-GUIDE.md` and `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`.
- `AGENT-INSTRUCTIONS/LOCAL/user-test.json` for the configured port.

**Build plan:**

1. `README.md` - replace the whole file with this exact text, character for character. Do not add a logo, a badge, a license section, an image or a deployment link:

````markdown
# toy-physics

A static soft-body and cloth and rigid-body physics playground that runs as plain files from the repository root.

---

**Contents**

- [Run the playground](#run-the-playground)
- [Run the checks](#run-the-checks)
- [What the page shows](#what-the-page-shows)
- [Requirements](#requirements)

## Run the playground

Requirements:

- Python 3, for `serve.py`.
- A browser with ECMAScript module support, for the page.
- Node.js, for the headless checks in [Run the checks](#run-the-checks).

Steps:

1. Run `python3 serve.py` from the repository root. The command prints `http://127.0.0.1:8911/`.
2. Open the printed URL in a browser. The canvas shows the scene and the tick counter advances.
3. To use another port, add `--port PORT`, for example `python3 serve.py --port 9000`. The command prints `http://127.0.0.1:9000/`.

## Run the checks

Run `node check.mjs` from the repository root. The command prints `ok` when the headless checks pass.

```sh
node check.mjs
```

## What the page shows

The canvas draws a seeded physics scene. The simulation advances in fixed ticks. The header counters report the tick, the step time in milliseconds, the frame rate, the body count, the particle count and the constraint count. Pause toggles the simulation between paused and playing. The button label reads Pause while playing and Play while paused, and the pressed state shows on the button. Reset rebuilds the opening scene. A browser reduced-motion setting starts the page paused, with the Play label shown.

## Requirements

[Requirements](/docs/requirements.md) states the requirements for the playground.
````

   Departures from `README-GUIDE.md`, stated here so no choice is left open, and listed again in the implementer closing report as that guide requires: the Why it exists, Features, Tech stack, Architecture and Data and limits sections stay out because the header sentence states the product, What the page shows covers the one page surface, and a one-page static tree has no architecture or data layer to describe at README length; Run the playground and Run the checks come first because item 66 names running the playground and its checks as the README job; no logo, badge, license section or image appears because the repository holds none of those assets.

2. Browser proof (Acceptance test below) for item 69 at desktop width 960 by 540 and at phone width 390 by 844, with one screenshot looked at at each width, saved to `/tmp/opencode/e3-desktop.png` and `/tmp/opencode/e3-phone.png` as proof artifacts for the receipt, not product files, per the browser load gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.

**Callers / wiring:**
- None. No file imports or links to `README.md` from product code, and no product file changes.

**Config / schema / migrations:**
- None. Nothing is stored and no configuration key is added. The `--port` flag the README names already exists in `serve.py`.

**Touched files:**
<!-- touched-files:start -->
- `README.md` - rewritten: header sentence, contents list, Run the playground, Run the checks, What the page shows, and Requirements sections with a root-relative link to `/docs/requirements.md`.
<!-- touched-files:end -->

**Rules / MUST NOT:**
- Describe only what this tree does. Do not present tools, scenarios, save slots, replay or any other requirement in `docs/requirements.md` as page behavior, because `index.html` on this branch has no such control.
- Do not invent a license, a logo, a badge, a CI status, a deployment address or a screenshot. A section with no verified content stays out.
- Every README claim is checkable against `serve.py`, `index.html`, `js/main.js` or `js/app.js` as read above. Stop and report a claim that reading cannot settle instead of guessing it.
- No plan or phase name, no history wording and no before-or-after wording in `README.md` (documentation style guide, content rule 1).
- Do not edit `docs/requirements.md`, `serve.py` or any `js/` file in this phase. A defect found there is reported, not fixed.

**Tests:**
- No new test function and no `check.mjs` change: documentation prose is verified by rereading the changed file against the sources named above, per the documentation-only gate in `AGENT-INSTRUCTIONS/LOCAL/gates.md`.
- Fast gate: `node check.mjs` prints `ok`, `git diff --check` passes, and `README.md` is reread in full after the rewrite.
- Conditional gate: browser load at desktop width 960 by 540 and at phone width 390 by 844, including one screenshot looked at at each width (saved to `/tmp/opencode/e3-desktop.png` and `/tmp/opencode/e3-phone.png`), under the `toy-physics-serve` lock, stopping only the server this session started by its PID; if the configured port 8911 is bound by a server this session did not start, leave it untouched and serve on a free port under the lock instead.
- Docs: `README.md` is the only documentation file created or changed. `docs/requirements.md` is unchanged.

**Acceptance test:**
- Executor: agent. Reread the finished `README.md` in full and check every sentence against `serve.py`, `index.html`, `js/main.js` and `js/app.js`; run `node check.mjs` and confirm it prints `ok`; run `git diff --check`.
- Serve the root with `python3 serve.py --port <port in AGENT-INSTRUCTIONS/LOCAL/user-test.json>` under the `toy-physics-serve` lock, stopping only the server this session started, by its PID.
- At desktop width 960 by 540 and at phone width 390 by 844: confirm the page loads, the tick counter advances, and the console carries zero errors. Look at one screenshot at each width, saved to `/tmp/opencode/e3-desktop.png` and `/tmp/opencode/e3-phone.png`, and state in the receipt what each screenshot shows.
- Confirm each Contents slug resolves to a heading present in `README.md` and that `/docs/requirements.md` resolves to the file under `docs/`.

**Completion checklist (gate):**
- [ ] Gate level requirements are satisfied.
- [ ] `README.md` presents the product, states how to run the playground with `python3 serve.py` and its `--port` option, and states how to run the checks with `node check.mjs`.
- [ ] `README.md` links `/docs/requirements.md` and every Contents slug resolves to a heading in the file.
- [ ] Every control and counter the README names exists in `index.html` on this branch, and every command it prints matches `serve.py` or the gates file.
- [ ] The page loads with zero console errors and an advancing tick counter at 960 by 540 and at 390 by 844, with one screenshot looked at at each width and named in the receipt.
- [ ] The closing report lists the `README-GUIDE.md` departures named in build step 1.
- [ ] `node check.mjs` prints `ok` and `git diff --check` passes.
- [ ] Safety commit on branch `plan-e` and a verification receipt.
- [ ] On passing evidence: compress this file into `phases/done/E3-<title>.md` (frozen contract only) and flip the `full-plan.md` status row to `done`.

**Exit:** `README.md` presents the playground and states how to run it and its checks, with a working link to the requirements page, and the page loads with zero console errors at desktop and phone width.
