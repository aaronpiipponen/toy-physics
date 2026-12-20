# User test: plan-e

## Coverage
| Story | A | B |
|---|---|---|
| accessibility/reduced-motion-starts-paused | fail | fail |
| controls/hover-and-press-feedback | fail | fail |
| controls/pause-pressed-state | pass | fail |
| controls/tool-and-toggle-states | fail | fail |
| panel-layout/desktop-panel-grouping | fail | fail |
| panel-layout/finished-presentation | fail | fail |
| panel-layout/phone-width-layout | fail | fail |
| readout/live-counters | fail | fail |
| readout/readout-readability | fail | fail |

## Problems
### P1 Reduced motion does not start the simulation paused
- Story: accessibility/reduced-motion-starts-paused (B)
- Steps: Open http://127.0.0.1:8912/ with `prefers-reduced-motion: reduce`; also inspect the served js/main.js.
- Expected: The page loads paused, the button reads Play, and the tick stays at 0 until Play is clicked.
- Actual: js/main.js sets `paused = false` unconditionally and never queries `matchMedia("(prefers-reduced-motion: reduce)")`; the page loads running with the Pause button and an advancing tick (498 on open, 549 after reload). Report A could not establish the reduced-motion precondition and also saw the page running on load.
- Kind: non-interactive
- Status: candidate

### P2 Controls show no pressed appearance (paused Play, selected Drag, active press)
- Story: controls/pause-pressed-state (B)
- Steps: Open the playground and click Pause so the button reads Play (aria-pressed="true"); compare it with Reset and with the running Pause state; also click Drag.
- Expected: A pressed control shows an accent-coloured fill and border with dark text, clearly different from unpressed controls, and keeps that appearance while hovered or keyboard-focused.
- Actual: The Play button always renders with the ordinary dark fill (#2e3045), grey border (#4a4c6b) and light-grey text (#ececf2); js/app.js sets aria-pressed but style.css has no `[aria-pressed="true"]` rule. No accent appears on hover, focus or press, and the selected Drag button likewise has no pressed look. (Report A of controls/pause-pressed-state observed a darker fill in its run; every other report observed none.)
- Kind: ui-interactive
- Status: candidate

### P3 Drag tool cannot be switched off or replaced by another tool
- Story: controls/tool-and-toggle-states (B)
- Steps: Open http://127.0.0.1:8912/ and click Drag; inspect the served js/app.js.
- Expected: Selecting a tool moves the selection to it, the selection can change to another tool or be cleared, and two tools are never highlighted at once.
- Actual: Drag's click handler only ever sets aria-pressed="true" and never clears it, and Drag is the only tool control on the page, so there is no way to switch selection off or replace it.
- Kind: ui-interactive
- Status: candidate

### P4 Hover feedback is missing on all playground controls
- Story: controls/hover-and-press-feedback (B)
- Steps: Open http://127.0.0.1:8912/ and move/hold the pointer over Drag, Pause/Play and Reset or away from them, comparing surface and border.
- Expected: Hovered controls visibly lighten their background and border.
- Actual: All three controls keep the same dark fill whether hovered or not; no hover lightening or border change is visible on any control. (Report B notes borders were partly masked by the screenshot annotation overlay; report A observed the same surface and border hovered and unhovered.)
- Kind: ui-interactive
- Status: candidate

### P5 Controls shift horizontally as the tick counter width or Pause/Play label changes
- Story: panel-layout/finished-presentation (A)
- Steps: Load the page; watch the top row as the tick gains digits and as Pause toggles to Play; click Reset.
- Expected: The Drag, Pause/Play and Reset buttons stay at fixed positions and sizes while counters update and the label changes.
- Actual: Drag moves between x=448 (tick 0, Play), x=466 (tick 632, Pause) and x=475 (four-digit tick); Pause is 78px wide while Play is 69px wide, shifting Reset about 10px; Reset to tick 0 shifts the row about 27px. The readout and buttons share one inline row and size from content.
- Kind: non-interactive
- Status: candidate

### P6 Readout is missing step time and frame rate counters
- Story: readout/live-counters (A)
- Steps: Open http://127.0.0.1:8912/ and inspect the Readout while playing, paused and after Reset.
- Expected: The Readout shows tick, step time in milliseconds, frame rate per second, bodies, particles and constraints, with step and fps updating as the scene plays.
- Actual: Only `tick`, `bodies 3`, `particles 60` and `constraints 104` appear; no step-time or fps value appears in any state (playing, paused or after Reset).
- Kind: non-interactive
- Status: candidate

### P7 No Controls panel or labelled control groups on the page
- Story: panel-layout/desktop-panel-grouping (A)
- Steps: Open http://127.0.0.1:8912/ at a desktop viewport and inspect the page, its interactive elements and its panel contents.
- Expected: A distinct control panel titled Controls beside the simulation canvas, with Readout, Tools, Toggles, Scenarios and Camera sections visibly separated, holding the readout and the tool, toggle, scenario and camera controls.
- Actual: A single full-viewport canvas with an inline top HUD row of counters and three buttons (Drag, Pause, Reset) sitting over the canvas. There is no Controls title, no section caption or divider, no panel surface, and no toggles, scenarios or camera controls; the page body has no text.
- Kind: ui-interactive
- Status: candidate

### P8 Controls are shorter than the 40 px minimum
- Story: panel-layout/phone-width-layout (B)
- Steps: Open the playground and measure each button's rendered box.
- Expected: Each control is at least 40 pixels tall.
- Actual: Drag, Pause and Reset each measure 33 pixels tall (69x33, 78x33, 78x33).
- Kind: non-interactive
- Status: candidate

### P9 Scene objects sit against the bottom edge and the composition is unbalanced
- Story: panel-layout/finished-presentation (A)
- Steps: Load the page and let the balls settle (or click Reset then Play); inspect the scene composition.
- Expected: Scene objects sit inside the view with comfortable margins and a balanced composition.
- Actual: All three resting balls sit within about 2-4 px of the bottom edge (report B observed the middle body touching the canvas bottom edge); the cloth is a small roughly 250x145 px patch in the top-left and most of the 1280x720 canvas is empty.
- Kind: ui-interactive
- Status: candidate

### P10 Moving versus resting is not distinguishable in the scene
- Story: panel-layout/finished-presentation (B)
- Steps: Observe the canvas across several seconds.
- Expected: Moving and resting items can be told apart at a glance.
- Actual: The cloth, particles and bodies all appear settled and static at sampled ticks with no motion cues, so what is moving and what is resting cannot be told at a glance.
- Kind: ui-interactive
- Status: candidate

### P11 Canvas drag has no touch-action handling at phone width
- Story: panel-layout/phone-width-layout (A)
- Steps: Inspect the canvas interaction setup (js/interaction.js uses pointer events on #scene; style.css has no touch-action rule).
- Expected: At phone width, dragging a body on the canvas with touch grabs and moves it instead of panning or scrolling the page.
- Actual: Pointer events are used, but without `touch-action: none` on the canvas a touch drag can be taken over by browser scrolling/panning. Touch gestures could not be exercised with the available browser tools, so this is observed from the served code and stylesheet.
- Kind: non-interactive
- Status: candidate

### P12 Focus indication is not visible on the focused Drag control
- Story: controls/hover-and-press-feedback (A)
- Steps: Tab to focus a control (Drag) and take a screenshot.
- Expected: Keyboard focus is visibly indicated on the focused control.
- Actual: The focused Drag control renders the same as the unfocused controls, with no visible focus indication. (Report B of controls/pause-pressed-state observed a clear solid focus outline on the Play button.)
- Kind: ui-interactive
- Status: candidate
