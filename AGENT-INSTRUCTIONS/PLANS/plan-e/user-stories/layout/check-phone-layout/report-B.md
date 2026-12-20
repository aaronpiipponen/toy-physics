# Report B: layout/check-phone-layout

## Steps and results
- Step: 1. Open http://127.0.0.1:8912/ in a browser window about 390x844 and check fit, panel-left/canvas-right layout and overlap.
  Result: fail
  Actual: Tooling gap - the tester browser context is fixed at viewport 1280x720 and the available browser tools (navigate, screenshot, text, click, type, key, scroll, back, upload) offer no viewport/device resize, so the page could not be viewed at ~390x844. At 1280x720 the page fits the width (document 1280x720, no horizontal scroll), the panel occupies x=0..300 with the canvas to its right from x=300, and they do not overlap.

- Step: 2. Compare panel and canvas widths at phone width.
  Result: fail
  Actual: Could not be measured at phone width for the same tooling reason. At 1280x720 the panel is 300px (~23% of the window width, under a third) and the 980px-wide canvas is clearly the larger area; nothing is drawn over the panel and the cloth grid plus bodies render in the canvas. Phone-width proportions are unverified.

- Step: 3. Read every panel heading and counter line at phone width.
  Result: fail
  Actual: Could not be verified at phone width. At 1280x720 the text tool and screenshot show each heading and counter on one line, unclipped: "Readout", "tick 827", "step 0.03", "fps 60", "bodies 3", "particles 60", "constraints 104", "Tools", "Toggles", "Pause", "Scenarios", "Reset", "Camera". Whether these lines stay un-wrapped and unclipped at 390px is unverified.

- Step: 4. Look at panel buttons, including Pause and Reset, for fit, height, gaps and overlap at phone width.
  Result: fail
  Actual: Could not be verified at phone width. At 1280x720 Pause (282x40 at 12,247) and Reset (282x40 at 12,335) sit inside the 300px panel with a gap between them, do not overlap, and are 40px tall; phone-width sizing and spacing are unverified.

- Step: 5. Press Tab to move focus through controls and screenshot the layout.
  Result: pass (at the available 1280x720 viewport only; phone-width verification blocked)
  Actual: Tab moved focus Pause -> Reset. Each focused control showed a visible focus outline fully inside the panel; the layout did not shift and scrolling stayed at 0 of 720. The screenshot shows a tidy panel with spaced groups and no overflow. This was observed at 1280x720, not at 390x844.

## Bugs
### Phone-width layout cannot be tested because the browser viewport is fixed at 1280x720
- Steps: Open http://127.0.0.1:8912/ with the tester browser and check the reported viewport; look for a resize tool in the available tool set.
- Expected: The story requires viewing the page in a window about 390 pixels wide and 844 pixels tall.
- Actual: The tester browser always reports "viewport 1280x720" and no provided tool can resize the viewport or emulate a phone. This is a tester-harness/configuration gap, not an observed product defect.

## Improvements
- Give the tester browser a viewport/device-size control or start it at the story's phone dimensions so phone-layout stories can be verified instead of blocked.
- Minor observation at 1280x720 only: the buttons' horizontal padding inside the panel looks slightly asymmetric (left offset 12px vs right offset ~6px if the panel is 300px wide); worth checking at phone width.

## What works well
- At 1280x720 (the only available viewport), the page fits without horizontal scrolling, panel and canvas are side by side without overlap, all headings and counters render on single unclipped lines, Pause and Reset are 40px tall and separated, and Tab focus outlines stay inside the panel without causing scrolling or layout shift.
