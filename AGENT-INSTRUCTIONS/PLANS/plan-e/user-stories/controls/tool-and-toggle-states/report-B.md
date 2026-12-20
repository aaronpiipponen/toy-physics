# Report B: controls/tool-and-toggle-states

## Steps and results
- Step: Open the playground in a browser window sized to 960 by 540, with no reduced-motion preference; inspect the panel sections and control states.
  Result: fail
  Actual: Configuration gap: the tester browser opens at a fixed 1280x720 viewport and exposes no resize or emulation tool, so neither 960x540 nor an explicit reduced-motion setting could be applied. At the available 1280x720 viewport the page shows the readout (tick, bodies 3, particles 60, constraints 104) and three buttons, Drag, Pause and Reset. There is no Tools section and no Toggles section, so there is no selected-tool or on-toggle state to note. Pause shows the ordinary unpressed look (dark fill, light text, neutral border). The document height equals the 720 viewport and scrolling reveals nothing below; the interactive element list contains only Drag, Pause and Reset.
- Step: Click Pause to establish the pressed appearance, then click Play to resume.
  Result: fail
  Actual: Clicking Pause changed its label to Play and froze the simulation (tick stayed at 1538 across two screenshots), and clicking Play changed the label back to Pause and resumed the simulation (tick advanced 1538 to 2034). However the pressed appearance never appeared: the Play button looked identical to Drag and Reset (dark fill #2e3045, light text #ececf2, neutral border #4a4c6b) rather than accent fill, accent border and dark text. Reading the served js/app.js and style.css in the browser shows app.js sets aria-pressed="true" on the pause button, but style.css has no [aria-pressed="true"] rule at all (only the base button rule and :focus-visible).
- Step: Look at the Tools section.
  Result: fail
  Actual: No Tools section exists in this build. The only tool-like control is the standalone Drag button in the top row; it has the same ordinary surface as Pause and Reset, with no visible selection highlight. Clicking Drag produced no visible change in its appearance (screenshot before and after are identical). Reading js/app.js shows its click handler only sets dragButton aria-pressed="true" and never clears it.
- Step: Select a different tool, if tools are present.
  Result: fail
  Actual: Only one tool control (Drag) exists, so there is no different tool to select. Clicking Drag sets aria-pressed="true" on it, but no accent moves and no highlight appears on any control.
- Step: Look at the Toggles section; if toggles are present, check on/off highlight and toggle one on then off.
  Result: fail
  Actual: No Toggles section and no toggle controls exist in this build (interactive element list contains only Drag, Pause and Reset). Nothing could be toggled.
- Step: Pause the simulation while a tool or toggle is highlighted, so two pressed controls are visible at once.
  Result: fail
  Actual: After clicking Drag (aria-pressed="true") and pausing (Play shown, aria-pressed="true"), both controls were on screen simultaneously. Both rendered with the same ordinary dark fill and light text as the unpressed Reset button, so neither looked pressed and neither was distinguishable from an unpressed control.
- Step: Resize the browser to 390 by 844 and repeat the press check.
  Result: fail
  Actual: Configuration gap: no viewport-resize tool is available; the browser stayed at 1280x720 (an attempt with the Control+Equal zoom key changed nothing; element positions stayed fixed). Even setting the width aside, the pressed highlight is absent at every width because style.css has no pressed-state styling, so the label/colour check cannot pass at phone width either.

## Bugs
### Pressed controls have no visual pressed appearance
- Steps: Open http://127.0.0.1:8912/, click Pause (label becomes Play), then click Drag.
- Expected: The Play button and the selected Drag button show the pressed look (accent fill, accent border, dark text), clearly distinguishable from unpressed controls such as Reset; this matches the aria-pressed="true" state the code sets.
- Actual: Drag, Pause/Play and Reset all render identically: dark fill #2e3045, light text #ececf2, border #4a4c6b. js/app.js sets aria-pressed on the pause button (and on Drag when clicked), but the served style.css defines no [aria-pressed="true"] rule, only base button and :focus-visible styles.

### Tools and Toggles panel sections are missing
- Steps: Open http://127.0.0.1:8912/ and inspect the page (screenshot, visible text, interactive elements, scroll, and the served js/app.js).
- Expected: The panel shows Tools and Toggles sections (with tool selection and on/off toggle controls).
- Actual: Only the readout and three buttons (Drag, Pause, Reset) exist. js/app.js mounts only #pause-button, #reset-button and #drag-button, and there are no toggle controls or section headings anywhere on the page.

### Drag tool cannot be switched off or replaced by another tool
- Steps: Open http://127.0.0.1:8912/ and click Drag.
- Expected: Per the story, selecting a tool moves the accent to it and never leaves two tools highlighted; there should be a way to select a different tool.
- Actual: Drag's click handler only ever sets aria-pressed="true" and never clears it, and Drag is the only tool control on the page.

## Improvements
- The HUD layout shifts while counters grow: with 3-digit tick the Drag button sat at x≈466 and at x≈475 once the tick reached 4 digits (before/after screenshots), because the counter text is not fixed-width. Giving the readouts stable widths (or using tabular-number fixed slots) would stop buttons moving under the pointer during play.
- A viewport-resize control in the tester browser would allow the story's 960x540 and 390x844 checks to be run instead of only the default 1280x720.

## What works well
- The Pause/Play toggle is functionally correct: clicking Pause switches the label to Play and freezes the simulation (tick stayed at 1538), and clicking Play switches the label back to Pause and resumes it (tick advanced to 2034).
- The base control styling is consistent and legible across Drag, Pause and Reset at the tested 1280x720 viewport.
