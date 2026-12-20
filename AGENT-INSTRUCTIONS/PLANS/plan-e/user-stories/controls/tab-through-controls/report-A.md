# Report A: controls/tab-through-controls

## Steps and results
- Step: Open the physics playground at http://127.0.0.1:8912/. The control panel shows Pause and Reset buttons (the only two interactive controls on the page).
  Result: pass
  Actual: Page loaded with the physics canvas running (fps 60, tick advancing) and buttons Pause and Reset listed in the panel.
- Step: Press Tab to move focus onto Pause.
  Result: pass
  Actual: Pause received a clear, light rounded focus outline around the whole button, distinct from the dark unpressed button background.
- Step: Press Tab again to move focus onto Reset.
  Result: pass
  Actual: Reset received the same clear focus outline, and Pause lost it.
- Step: Press Tab once more from Reset.
  Result: pass
  Actual: Focus left the page controls (only two tabbable controls exist) with no lingering focus ring; a further Tab wrapped back to Pause.
- Step: With Pause focused, press Space to activate it.
  Result: pass
  Actual: Button label changed Pause -> Play, its background changed from dark to a distinctly pressed purple fill, the focus outline remained visible, and the readout tick stopped advancing (simulation paused).
- Step: With Reset focused, press Enter to activate it.
  Result: pass
  Actual: Readout tick reset to 0 and the bodies returned to their initial positions, showing the Reset action worked via keyboard.
- Step: Shift+Tab back to Play and press Space again to resume.
  Result: pass
  Actual: Label changed Play -> Pause, background returned from purple to dark unpressed styling, and the readout tick resumed advancing.
- Step: Check pressed vs unpressed appearance across states.
  Result: pass
  Actual: Unpressed Pause and Reset are dark grey; the pressed (paused-simulation) state is a saturated purple fill plus the label changes to Play. The two states are clearly distinct.

## Improvements
- The control panel shows the group headings "Tools" and "Camera" with no controls under them (only "Toggles" -> Pause and "Scenarios" -> Reset have buttons). If those groups are meant to hold controls in this plan, they are empty; if other plans own them, nothing to change.
- The Pause/Play button's pressed state is shown by a purple fill; adding an `aria-pressed` state would help assistive technology, though visually it is already distinct.

## What works well
- Tab order is natural (Pause then Reset) and the focus outline is clearly visible on both buttons in both the unpressed dark style and the pressed purple style.
- Both Space and Enter activate focused buttons and produce visible state changes (pause/resume label and colour, reset tick to 0).
- Pressed and unpressed states are unmistakably different.
