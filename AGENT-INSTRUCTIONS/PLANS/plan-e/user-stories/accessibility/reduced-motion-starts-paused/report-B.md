# Report B: accessibility/reduced-motion-starts-paused

## Steps and results
- Step 1: Enable reduced motion in the browser or OS, then open the playground in a 960 by 540 window.
  Result: fail
  Actual: The tester browser exposes no reduced-motion emulation or OS-setting control and its viewport is fixed at 1280x720, so the preference could not be enabled and the window size could not be set (configuration gap). In the browser's default state, opening http://127.0.0.1:8912/ loaded the page running: the button read `Pause` (the unpressed/playing branch of `js/app.js`), the tick readout was already 498 after the page settled, and the canvas was animating. The served `js/main.js` initializes `let paused = false` unconditionally and contains no `matchMedia("(prefers-reduced-motion: reduce)")` check; `js/app.js` has none either, so reduced motion cannot start the page paused in any environment. `style.css` also has no pressed accent styling for `aria-pressed="true"`.
- Step 2: Watch the tick counter for a couple of seconds without clicking.
  Result: fail
  Actual: On load the tick advanced on its own from 498 to 802 across two screenshots with no interaction. (Manually clicking Pause at tick 1346 did hold the tick at 1346 across two screenshots, so pausing works once triggered; the page simply never starts paused.)
- Step 3: Look at the scene and the readout.
  Result: pass
  Actual: The opening scene is drawn on the canvas (cloth grid and three circles) and the readout shows bodies 3, particles 60, constraints 104 — populated values, no blank canvas. This was observed while already running rather than at tick 0 because the page did not start paused.
- Step 4: Click the button that reads Play once.
  Result: fail
  Actual: Under the required start state the button never reads `Play`, so the step cannot be performed as written. As a fallback I clicked `Pause` to get a `Play` button, then clicked `Play`: the label changed to `Pause`, the tick advanced 1346 to 1872, and the scene moved. However, while paused the `Play` button had no pressed accent appearance; it looked identical to the ordinary unpressed button (only the tester's magenta highlight box was visible).
- Step 5: Pause again, then reload with reduced motion still enabled.
  Result: fail
  Actual: After pausing and navigating back to http://127.0.0.1:8912/, the page reloaded running with the button reading `Pause` and the tick already at 549 and advancing, not `Play` with tick fixed at 0.

## Bugs
### Reduced motion does not start the simulation paused
- Steps: Open http://127.0.0.1:8912/ with `prefers-reduced-motion: reduce` (requirement 63); also inspect the served `js/main.js`.
- Expected: The page loads paused, the button reads `Play`, and the tick stays at 0 until Play is clicked.
- Actual: `js/main.js` sets `paused = false` unconditionally and never queries `matchMedia("(prefers-reduced-motion: reduce)")`; the page loads running with `Pause` and a tick that advances (498 on open, 549 after reload).

### Pressed Play button has no distinct appearance
- Steps: Load the page, click `Pause` so the button reads `Play` with `aria-pressed="true"`, and compare it with the unpressed `Pause` state.
- Expected: The paused Play button shows a pressed accent appearance.
- Actual: The button keeps the same dark background and border as the unpressed button; `style.css` has no `[aria-pressed="true"]` rule.

## Improvements
- Give the tester browser reduced-motion emulation and a viewport-size option (960x540 here), or document how testers are expected to set them.
- Implement requirement 63: read `prefers-reduced-motion: reduce` at startup, start the loop paused, and drive the controls through `setPaused(true)` so the label, `aria-pressed`, and any pressed styling follow.
- Add visible styling for `[aria-pressed="true"]` (for the pause button and the toggle/tool controls generally).

## What works well
- The Pause/Play control toggles its label and pause state correctly: pausing held the tick steady (1346 to 1346) and clicking Play resumed ticks and motion.
- The canvas renders the seeded opening scene with the expected counts (bodies 3, particles 60, constraints 104).
