## Phase E6 - User-test remediation

**Status:** done.
**Depends on:** E6r (done), with E1, E2, E4, E4r, E5, E3, E3r and UT done, and the shared design `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-coding-done.md`.
**Gate level:** standard.

**Contract:**
- `js/render.js`, `drawWorld(ctx, world, width, height)`: the four-argument branch signature and the in-function `clearRect(0, 0, width, height)` remain. It fills the floor band `#3a3c5a` with `fillRect(0, world.height, width, height - world.height)`, draws the floor line `#a3a4b8` with `lineWidth` 2 at `world.height` from x 0 to `width`, draws constraints in `#e0a458` with `lineWidth` 1, draws particles in `#a98ae0` with pinned radius 3 and free radius 2, and draws bodies from `bodyOutline` in `MATERIALS[body.material].color` (`#ececf2`). Its doc comment stays `/** Draw the floor, cloth constraints, particles and falling circles. */`.
- `js/main.js`: module-local `const FLOOR_BAND_HEIGHT = 24;`, not exported. World height is `canvas.height - FLOOR_BAND_HEIGHT` at the initial `createWorld`, in `onReset`, and in the resize listener; the frame keeps calling `drawWorld(ctx, world, canvas.width, canvas.height)` with the full canvas size. The E1 clock, step statistics, frame-rate sampling, Pause and Reset wiring are unchanged.
- `style.css`: `section.panel-group:not(:has(button, select, input)) { display: none; }` follows the `.panel-group` rule. It hides the branch's `tools` and `camera` groups and keeps `toggles`, `scenarios` and `readout` shown. The rule names no group, control id or class; no JavaScript, transition or animation is added.
- `README.md`: the "Panel controls and responsive layout" paragraph carries the exact sentence ``A section that holds no controls is not shown unless it is the `Readout` section.`` before the Toggles sentence. `docs/requirements.md` and `docs-pass.md` (`None.`) are unchanged.
- P1 to P4 hold on branch `plan-e` at 390 by 844, 960 by 540 and 1280 by 720: layout holds, the 24 px floor band and floor line are visible with all three circles inside the canvas above the floor line, Tools and Camera are hidden with no displayed group empty, and constraints `#e0a458`, particles `#a98ae0`, bodies `#ececf2`, floor line `#a3a4b8`, floor band `#3a3c5a` and background `#232434` are pairwise distinct.
- Only `js/main.js`, `js/render.js`, `style.css` and `README.md` changed. No camera, `js/camera.js`, device-pixel-ratio sizing, caller clearing, `resizeWorld`, `KIND_COLORS`, grab mark, `touch-action` or plan-c controls exist on branch `plan-e`. No test function added or deleted (`check.mjs` unchanged), no checker, timing assertion or retained record added.

**Invariants kept:**
- The E6r branch boundary held. The release merge replaces the branch floor drawing and scene colors with the E6r target: five-argument camera renderer, `KIND_COLORS`, `resizeWorld`, `touch-action`, caller clearing and device-pixel-ratio frame entry.
- CSS stays selector-based, so control groups added at the release merge show automatically through the `:has` rule; the rule is part of the merged stylesheet.
- P1 to P4 branch fixes leave the E1, E2, E4, E4r, E5, E3 and E3r contracts in force.
- No build step, backend, dependency, external asset or absolute path. No permanent file names a plan or a phase.

**Recorded run and gates:**
- Receipt revision `3896203..fc6b18a` (head `fc6b18a`), plus README wording correction `478a52c` made during review. `node check.mjs` printed `ok` and exited 0; `node --check` exited 0 for each `js/` file; `python3 -m py_compile serve.py` and `git diff --check` exited 0. Browser-load gate via Playwright Chromium on port 8912 under the `toy-physics-serve` lock at 1280 by 720, 960 by 540 and 390 by 844 (same open page resized without reload and resized back) reported zero problems and zero console errors; screenshots inspected; server PID stopped, port confirmed not listening, lock released. The README correction was reread and `git diff --check` passed; no code, stylesheet, markup or server file changed after the tested head. Review returned no real code finding; the reviewer wording note about the empty-section sentence was fixed directly in `README.md` (`478a52c`). The implementer disclosed harness reruns (over-strict browser assertions corrected and rerun to zero problems; product code unchanged). Not run: agent generation (unchanged); slow gate (none required).

**Guarantees later phases rely on:**
- P1 to P4 are fixed on branch `plan-e`, whose head is ready for the user-run release. The release merge applies the E6r target and keeps the selector-based `:has` rule and the README sentence.
- `REL` is the only remaining row, has no phase document, and completes through the user's `/release` gate.
