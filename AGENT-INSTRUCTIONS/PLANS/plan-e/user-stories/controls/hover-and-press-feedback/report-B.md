# Report B: controls/hover-and-press-feedback

## Steps and results

- Step 1: Open the playground in a browser window sized 960 by 540 with no reduced-motion preference.
  Result: fail (blocked by tooling; observed at 1280x720)
  Actual: The tester browser opened at viewport 1280x720 and no viewport-resize control is exposed by the available browser tools, so the 960x540 window could not be set. At 1280x720 the page shows three controls: Drag (69x33), Pause (78x33) and Reset (78x33), all with a dark panel-like fill. The control borders could not be visually confirmed because the annotated screenshot draws magenta highlight boxes over the element bounds.

- Step 2: Move the pointer over an unpressed control (Reset) without pressing it.
  Result: fail (no hover-only tool; hovered state approximated and showed no response)
  Actual: No pointer-move/hover-only tool is available, so I clicked Reset at its centre (683,26) and inspected the following screenshot with the pointer resting on Reset. Reset's fill looked identical to the non-hovered Drag and Play controls; no lightening of background or border was visible. (Border colour is masked by the annotation overlay, so the fill comparison is the reliable observation.) No neighbour movement occurred between those two screenshots in which no state changed.

- Step 3: Press and hold the pointer on a control, then release.
  Result: fail (partly blocked; release action passed, held-state accent not observable, layout shifted)
  Actual: No press-and-hold tool exists; only click (press + release). The while-held accent and dark text could not be observed. On release, Reset did run its action: the tick readout went from 1126 to 0, the bodies returned to their initial layout, and the cloth rebuilt. However the control rectangles did shift after the action: before Reset, Drag/Pause/Reset were at x=475/560/644; after Reset they were at x=448/533/617 (27 px left) because the tick counter text became shorter.

- Step 4: Pause the simulation so the button shows Play, then hover it.
  Result: fail
  Actual: Clicking Pause changed the label to Play (width shrank 78 -> 69) and froze the simulation (tick stayed at 1126 across two screenshots), so the paused state is real. The Play button showed the same dark fill and light text as the unpressed Drag and Reset controls; no accent appearance was present in the paused/pressed state, and none appeared with the pointer left over it. The expected "pressed accent appearance stays in place" is missing.

- Step 5: Move the pointer over the remaining controls in the panel, including any tools, toggles and scenario controls present.
  Result: fail
  Actual: The only controls present in the DOM are the three buttons Drag, Pause/Play and Reset (no other tools, toggles or scenario controls exist; the page is not scrollable, 0 of 720). After clicking each control its pointer was left on it and a screenshot was taken: Reset, Drag and Play/Pause each kept the same dark fill as the non-hovered controls, with no visible hover lightening and no pressed accent anywhere. Clicking Drag produced no visible label change, state change or accent response.

- Step 6: Resize the browser to 390 by 844 and tap an unpressed control once.
  Result: fail (resize blocked; tap/layout expectation failed)
  Actual: No viewport-resize tool is available, so the 390x844 layout could not be exercised (browser stayed 1280x720). A single click ("tap") on the unpressed Reset did trigger its action (tick reset to 0, scene rebuilt), but it gave no visible accent response in the resulting screenshot and the control layout shifted afterwards (see the 27 px shift in Step 3), contradicting "the layout does not shift afterwards".

## Bugs

### Controls shift horizontally when the tick counter width or Pause/Play label changes
- Steps: Load the page, note Drag x=475, Play x=560 (69 wide), Reset x=644. Click Reset. Note Drag x=448, Play x=533, Reset x=617. Separately click Pause and compare positions.
- Expected: Control rectangles stay put; neighbours do not move and size does not change during any state.
- Actual: After Reset the three controls moved 27 px left because the inline tick counter text got shorter (1126 -> 0). Clicking Pause changes the button label Pause -> Play and its width 78 -> 69, and growth of the tick readout (tick 605 -> 1126) shifts all controls right. The controls are laid out inline after the tick counter and their width depends on the label text.

### Paused ("pressed") Play button has no accent appearance
- Steps: Click Pause. Observe the Play button.
- Expected: The pressed control takes the accent colour with dark text, staying obvious even when hovered.
- Actual: Play renders with the same dark background and light text as the unpressed Drag and Reset buttons.

### No visible hover feedback on any control
- Steps: Click Reset (pointer stays on Reset) and inspect the screenshot; repeat with Drag and with Play/Pause.
- Expected: Hovered controls lighten their background and border.
- Actual: The hovered control's fill looked identical to the non-hovered controls. No hover lightening was observed on Reset, Drag or Play/Pause. The border colour could not be checked because the screenshot annotation covers element borders.

### Drag control shows no reaction to click
- Steps: Click Drag.
- Expected: A control reacts; a toggled/pressed tool shows its accent state.
- Actual: No visible change in label, state, accent or hover appearance after clicking Drag.

## Improvements
- Give the top-bar buttons a fixed/minimum width (so Pause -> Play does not resize them) and take the tick counter out of the same inline flow or give it a fixed width so digit changes cannot shift the controls.
- Add explicit :hover, :active and pressed/toggled (aria-pressed) styles with distinct accent background and dark text, and apply them to Drag so its active/tool state is visible.
- Extend the user-test browser tooling with viewport resizing and hover-only / press-and-hold pointer actions, and avoid letting annotation boxes cover control borders so hover border changes are observable.

## What works well
- Reset rebuilds the scene: tick restarted at 0 and the bodies and cloth returned to their initial arrangement.
- Pause freezes the simulation (tick remained 1126 across screenshots) and the button switches to Play; clicking Play resumes the simulation and the button switches back to Pause.
- Within a stable state, buttons keep their height (33 px) and inline alignment; no control disappeared or became unclickable.
