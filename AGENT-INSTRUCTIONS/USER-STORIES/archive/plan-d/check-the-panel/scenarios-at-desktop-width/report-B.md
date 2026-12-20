# Report B: check-the-panel/scenarios-at-desktop-width

Note: the tester browser reported a 1280x720 viewport rather than the 1280x800 window named in the story. The width matched; the height was 80 px short.

## Steps and results
- Step: Open the playground at http://127.0.0.1:8912/ and inspect the Scenarios controls from top to bottom.
  Result: fail
  Actual: all named controls are present — Preset/Opening, Reset, Replay, Slot name with its field, Save, Saved slots with its selector, Load, Export and Import with its file picker ("Choose File / No file chosen") — and every label is visible. However the two rows do not keep related controls together: the Slot name field is at the far right of the first row while its Save button wraps to the far left of the second row, immediately before "Saved slots".
- Step: Check for clipping, truncation, overlap and visible separation from other control groups and the canvas.
  Result: fail
  Actual: no label, caption or preset name is clipped; "Opening" and "Choose File / No file chosen" are fully readable. But there is no visible Scenarios section boundary, heading, border or distinct panel background: every label and control sits directly on the same dark background as the canvas, and Pause adjoins Preset with no separation between control groups. The Scenarios controls are not distinct from other groups or from the canvas.
- Step: Inspect control states on a fresh browser with no saved slots.
  Result: fail
  Actual: Saved slots is an empty 22x19 disabled selector and Load is disabled (it is absent from interaction and marked disabled), but Load's caption renders as bright as the active Export caption rather than clearly dimmed. The Saved slots selector is also only a tiny blank box. The other controls look active.
- Step: Inspect the whole page at desktop width.
  Result: fail
  Actual: the canvas area remains the largest part of the page, there is no horizontal scrolling, the rightmost control ends about 24 px inside the right edge, and the text is comfortably readable. However, at the available 1280x720 viewport three white simulation bodies are visibly cut off by the bottom edge of the window. No vertical scrolling is available to reach them.

## Bugs
### Scenarios controls have no visible section grouping or separation
- Steps: Open http://127.0.0.1:8912/ at 1280 width and look at the top control area.
- Expected: The Scenarios section is visibly separate from other control groups and from the canvas, with sections distinct from one another.
- Actual: All controls and labels are laid out unboxed on one uniform dark background with no headings or panel boundaries; Pause sits directly beside Preset and the controls appear to float over the canvas background.

### Save wraps away from the Slot name field
- Steps: Open http://127.0.0.1:8912/ at 1280 width and compare the Slot name field with the Save button.
- Expected: Slot name and Save sit together in a tidy row/group.
- Actual: Slot name is at the far right of row one (roughly x=1078–1256) while Save is at the far left of row two (x=14, y=51), directly before "Saved slots"; the line wrap splits the input from its save button.

### Disabled Load is not clearly dimmed
- Steps: Open a fresh browser at http://127.0.0.1:8912/ with no saved slots and compare the Load and Export captions.
- Expected: Load appears clearly disabled/dimmed.
- Actual: Load is functionally disabled, but its caption is as bright as the active Export caption and it has no obvious visual disabled treatment; the Saved slots selector is only a tiny empty 22x19 box.

### Simulation bodies are cut off at the bottom window edge
- Steps: Open http://127.0.0.1:8912/ in the available 1280x720 viewport and look at the bottom of the page.
- Expected: No page content is cut off at the window edges.
- Actual: Three white circular bodies are partially clipped by the bottom edge of the window, and the page cannot scroll vertically to show them. This may be due to the 720 px viewport height rather than the requested 800 px, but it is visible in this run.

## Improvements
- Put the whole Scenarios group in a clearly titled/padded panel that wraps the entire set of controls, so it is visibly separated from other groups and the canvas.
- Wrap controls by semantic groups (keep Slot name, Save, Saved slots, Load together) rather than letting a single flex row split Slot name from Save.
- Give disabled buttons and empty selectors an unmistakable dimmed style, and keep the disabled selector at a usable width or clear placeholder appearance.
- Scale the simulation/canvas to the actual viewport height so bodies are not left outside the visible window on shorter desktop windows.

## What works well
- Every required label and control is present and readable; the chosen preset "Opening" and the file-picker text fit without truncation.
- The Preset dropdown opens and lists all presets ("Opening", "Cloth drape", "Rope drop", "Ball rain", "Stack corner", "Stress") with readable entries.
- No horizontal scrolling occurs, the rightmost Slot name field stays inside the window, and text has comfortable contrast and size at desktop width.
- Saved slots and Load are correctly non-interactive when there are no saved slots.
