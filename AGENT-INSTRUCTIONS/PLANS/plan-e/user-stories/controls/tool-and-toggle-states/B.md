1. Open the playground in a browser window sized to 960 by 540, with no reduced-motion preference.
   Expected: the panel shows the Tools and Toggles sections. If they contain tool or toggle controls, note which tool is selected and which toggles are on. The Pause button shows its ordinary unpressed appearance.

2. Click Pause to establish the pressed appearance.
   Expected: the button changes to Play and shows the pressed look: accent fill, accent border and dark text. This is the reference for a selected tool or an on toggle. Click Play again to resume; the button returns to the ordinary look.

3. Look at the Tools section.
   Expected: if tools are present, exactly one tool is visibly selected with the same accent fill and dark text as the pressed Pause button, while the other tools have the ordinary control surface. If the section is empty in this build, record that observation and continue.

4. Select a different tool, if tools are present.
   Expected: the accent moves to the newly selected tool and the previous tool returns to the ordinary surface; never two tools highlighted at once.

5. Look at the Toggles section.
   Expected: if toggles are present, every toggle that is on has the accent fill and dark text, and every toggle that is off has the ordinary control surface. Toggle one on and then off: the highlight appears and disappears with the state, and any other elements in the scene change accordingly.

6. Pause the simulation while a tool or toggle is highlighted, so two pressed controls are visible at once.
   Expected: both pressed controls share the same pressed appearance, clearly distinguishable from any unpressed control in the panel.

7. Resize the browser to 390 by 844 and repeat the press check.
   Expected: the pressed control is still clearly highlighted at phone width, with its label readable and its pressed colour not lost at the smaller size.
