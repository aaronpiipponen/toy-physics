# Report B: finished-presentation/finished-look-at-phone-width

## Steps and results
- Step: Set the browser viewport to phone size (about 390x844) and open http://127.0.0.1:8911/
  Result: fail (not testable)
  Actual: The tester visual browser exposed no viewport-resize control. Every page state reported `viewport 1280x720`, so the page was only exercised at desktop size. Phone-width layout, horizontal scrolling, panel/canvas split and palette at 390px could not be verified.
- Step: Look over the panel as a whole (at the available 1280x720 viewport)
  Result: pass (at 1280x720 only)
  Actual: Panel is a left column ~300px wide; Readout counters (tick, step ms, fps, bodies, particles, constraints) are right-aligned and fully visible; headings Toggles, Scenarios, Camera and the Pause/Reset buttons are visible with left/right margins. Labels are not clipped (the apparent clipping of "Toggles"/"Scenarios" in the annotated screenshot is the tool's pink ref label drawn over the heading text). Pause and Reset both render 290x40 with the same shape.
- Step: Look at the scene on the canvas while it runs (at 1280x720)
  Result: pass with caveat
  Actual: Canvas occupies the large right area; cloth grid with 60 purple particles and 104 lines is visible against the dark backdrop, and three light circles are visible near the bottom. Caveat: at this viewport the three circles and the faint floor line sit right at the bottom edge, and the circles are cut off by the bottom of the page (no scrolling available) — see Bugs. Whether this also happens at 390x844 is unverified.
- Step: Select Pause
  Result: pass
  Actual: Button label switched Pause → Play and the button filled with the purple accent (pressed state) while pressed; no layout shift (same 290x40 box).
- Step: Select Play
  Result: pass
  Actual: Label returned Play → Pause, button returned to neutral dark fill, same size/position.
- Step: Select Reset
  Result: pass
  Actual: Scene rebuilt and tick counter dropped from ~5320 to ~624; no layout jump.
- Step: Move focus with Tab
  Result: pass
  Actual: Tab moved focus to Reset, which showed a clear purple focus outline ring. Pause did not show an outline when not focused. Only two focusable controls exist (Pause/Play and Reset); a second Tab leaves the page.
- Step: Judge the page as a finished phone interface
  Result: not testable
  Actual: Blocked by the missing viewport resize; judgement only applies to 1280x720 where the layout reads as a coherent desktop/tablet tool, not verifiable as phone width.

## Bugs
### Bottom of canvas is cut off at 1280x720 (scene clipped)
- Steps: Open http://127.0.0.1:8911/ at the default 1280x720 viewport and inspect the canvas bottom.
- Expected: The three circles and the floor line are fully visible within the canvas.
- Actual: The three light circles sit at the bottom edge with their lower halves clipped by the viewport, and the faint floor line appears to cross through them. Document scroll height equals viewport height (0 of 720), so the cut-off cannot be scrolled into view. (Phone-width 390x844 behaviour not verified.)

## Improvements
- Provide a viewport-resize (device emulation) capability in the tester visual browser so phone-width stories (390x844) can actually be executed; this run could only inspect 1280x720.
- The gap between section headings and the buttons beneath them is tight; slightly more vertical breathing room would read as more deliberate once the phone layout is checked.

## What works well
- Pause/Play toggles between neutral and purple pressed accent with a clear label change and no size/position shift.
- Reset rebuilds the opening scene promptly.
- Tab focus produces a clear purple outline ring on the focused control.
- Counters and panel labels render completely with no visible clipping at the tested viewport.
