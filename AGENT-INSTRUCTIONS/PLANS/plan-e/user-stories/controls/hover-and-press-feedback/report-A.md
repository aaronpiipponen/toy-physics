# Report A: controls/hover-and-press-feedback

## Steps and results
- Step: Open http://127.0.0.1:8912/ at desktop size (viewport 1280x720) and inventory the controls.
  Result: pass
  Actual: Three controls are present in the top row: "Drag", "Pause" (toggles to "Play"), "Reset". No other controls and no scrolling (document 720px tall, viewport 720px).
- Step: Park the pointer on empty canvas, screenshot; then move the pointer over "Drag" (click it and leave the pointer on it), screenshot; compare surface and border.
  Result: fail
  Actual: The button looks identical in both states: same dark surface, same light text, no border/surface change and no accent colour. Element box stayed 69x33 at the same position (no layout shift from hover).
- Step: Same hover check on "Pause"/"Play" and "Reset".
  Result: fail
  Actual: Both look identical whether hovered or not; no surface or border change on any control. Clicking "Pause" toggles the label to "Play" (functional), and "Reset" resets the simulation/counter (functional), but neither shows any styling response.
- Step: Tab to a control to give it keyboard focus and screenshot.
  Result: fail
  Actual: No visible focus indication on the focused "Drag" control either; it renders the same as the unfocused controls.
- Step: Press the controls and look for an immediate accent-coloured response.
  Result: fail (observed states)
  Actual: No accent colour appears on any control in any observable state (hovered, focused, or immediately after a click). The middle of the press cannot be captured because the click tool releases before the screenshot, so the pressed frame itself could not be observed directly.
- Step: Check that hover/press does not shift the layout.
  Result: pass for hover; fail for the Pause/Play toggle
  Actual: Hover leaves every control's bounding box unchanged. However, clicking "Pause" changes its label to "Play", reducing its width from 78px to 69px and shifting "Reset" 10px left (x=654 to x=644 at that tick). Also, the counter readout has no reserved width, so when the tick count grows a digit (574 -> 3599) all controls shift 9px right, and Reset (tick reset to 0) shifts them 27px left.
- Step: Check the touch-screen tap response.
  Result: not tested
  Actual: This browser session has no touch emulation; only pointer/keyboard interaction at desktop size could be exercised.

## Bugs
### Hover feedback is missing on all playground controls
- Steps: Open http://127.0.0.1:8912/. Park the pointer on empty canvas and take a screenshot. Move the pointer onto "Drag" (or "Pause"/"Play" or "Reset") and take another screenshot.
- Expected: The control's surface and border change visibly on hover, and it looks alive.
- Actual: All three controls render with the same dark surface and same border hovered as unhovered; nothing changes visually on hover.

### No visible accent feedback on press or focus
- Steps: Click "Drag", "Pause"/"Play" or "Reset" with the pointer over the control, or Tab to focus a control, then take a screenshot.
- Expected: Pressing gives an immediate accent-coloured response (and keyboard focus is visible).
- Actual: No accent-coloured response or focus styling is ever visible on the controls. (The held-down frame could not be captured with the available click tool, so the immediate mid-press frame is unverified; all states that could be observed show no accent.)

### Clicking Pause shifts the neighbouring Reset control
- Steps: With tick count stable (e.g. paused), note "Reset" x-position, click "Pause", compare positions.
- Expected: Pressing a control gives feedback without shifting the layout.
- Actual: The "Pause" button's label becomes "Play" and its width shrinks from 78px to 69px, moving "Reset" 10px left (x=654 -> 644 at the same tick).

## Improvements
- Reserve a fixed width for the counter readout and a fixed min-width for the "Pause"/"Play" button so the changing tick digit count and label swap do not move the controls. Observed shifts: 3-digit to 4-digit tick (574 -> 3599) moved controls 9px; Reset to tick 0 moved them 27px; Pause -> Play moved Reset 10px.
- Only the "Drag", "Pause"/"Play" and "Reset" controls exist on this page. If the story expects tools, toggles, scenarios and camera panel groups, those groups were not present to test.

## What works well
- All three controls are reachable by pointer and keyboard, and "Pause"/"Play" and "Reset" behave functionally (pause toggles label, reset restores tick 0 and initial bodies).
- Hovering a control does not change its size or position, so any hover styling that is added will start from a stable layout.
