1. Open the playground in a browser window sized to 960 by 540, with no reduced-motion preference set.
   Expected: the simulation plays, and the Pause button reads Pause with the normal control surface — not the accent fill used for a pressed state. The scene on the canvas is moving and the tick counter is advancing.

2. Click the Pause button once.
   Expected: the scene stops moving and the tick counter stops advancing. The button now reads Play and is visibly pressed on the control itself: its fill and border switch to the accent colour and its text becomes dark, clearly different from an unpressed control such as Reset.

3. Move the pointer over the pressed button and hold it there without clicking.
   Expected: the button keeps its pressed accent appearance; it does not fall back to the ordinary hover shade. Its size and position do not change.

4. Click the button again.
   Expected: the scene resumes moving, the tick counter continues advancing, and the button reads Pause again with the ordinary control surface and normal hover behaviour.

5. Pause once more, then press Tab to move focus to the button.
   Expected: a clear solid outline appears around the focused button, and the pressed state remains visible at the same time. Clicking it once more resumes the simulation and the outline clears when focus leaves.
