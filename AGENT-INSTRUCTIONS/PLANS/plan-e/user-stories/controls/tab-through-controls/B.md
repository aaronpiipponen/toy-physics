# B: Tab through the controls

1. Open the playground at the address given for this run in a desktop browser window, then press the Tab key repeatedly to move keyboard focus through the controls in the panel.
   Expected: each control that receives focus shows a clear, visible outline around it in the accent color used for highlights. The outline is distinct from the control's normal border and is not cut off by the edge of the panel or another control. Focus visibly moves from one control to the next, including Pause and Reset.

2. Stop when the Pause button has focus. Note its appearance, then press Enter to activate it.
   Expected: the Pause button acts: it changes to Play and shows the pressed highlight, visibly different from the unpressed look it had a moment before. Press Enter again to return it to Pause and the ordinary unpressed look.

3. Move focus to Reset with the Tab key and compare the buttons.
   Expected: when neither button is pressed, Pause and Reset look like a matched pair of controls with the same height, corner rounding, spacing around the text and ordinary color. They do not overlap each other or the panel edge, and their labels are fully readable.

4. Press Enter on Reset.
   Expected: the scene restarts and the tick counter drops back near zero, giving visible feedback that the button responded.
