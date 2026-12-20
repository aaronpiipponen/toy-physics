# Report A: panel-layout/finished-presentation

## Steps and results
- Step: Open http://127.0.0.1:8912/ and inspect the whole page.
  Result: fail
  Actual: The page shows only a dark canvas, a top-left monospace readout (`tick … bodies 3 particles 60 constraints 104`), three buttons (`Drag`, `Pause`, `Reset`) and a small cloth patch at the upper left. No scenario, toggle or camera controls are present. The readout says the page body has no text, so the counter is not exposed as normal text.
- Step: Judge the scene composition at rest.
  Result: fail
  Actual: The cloth is small and pinned near the upper-left corner; the three white balls start over the cloth and settle along the very bottom edge with only ~2-4 px below them (centers y≈695-699 with radii ~19-21 in the 720 px viewport, i.e. almost clipped). Most of the canvas is empty. There is no panel layout around the scene.
- Step: Click `Pause`.
  Result: pass
  Actual: The label changes to `Play` and the tick counter stops advancing (stayed at 2810 across two screenshots).
- Step: Click `Reset` while paused, then click `Play`.
  Result: pass
  Actual: `Reset` puts the tick back to 0 and restores the initial scene (balls back over the cloth); clicking `Play` resumes motion (tick reached ~632 and the balls fell to the bottom).
- Step: Click `Drag`.
  Result: fail
  Actual: The button's label, size and appearance do not change and there is no visible state indicator; a canvas click showed no visible reaction. No visible response to the control.
- Step: Watch the top row while the counter advances or the pause button toggles.
  Result: fail
  Actual: The whole button row shifts horizontally whenever the tick digit count changes and whenever `Pause`/`Play` changes label. Observed `Drag` x positions: 448 at tick 0 with `Play`, 466 at tick 632 with `Pause`, 475 at tick 1788 with `Pause`/`Play`, 466 at tick 540, 475 at tick 8047. The row visibly jitters.
- Step: Try to check the story's 960x540 desktop and 390x844 phone sizes.
  Result: blocked (tool limitation)
  Actual: The visual browser is fixed at a 1280x720 viewport and exposes no viewport-resize tool; `Control+Equal`/`Control+=` did not change the layout. The 960x540 and 390x844 checks could not be performed. From the observed inline row (counter text followed by buttons, ~700 px total width at four-digit ticks), a 390 px viewport would very likely wrap or overflow, but this is inferred, not observed.

## Bugs
### Top control row jitters as the counter and Pause/Play label change width
- Steps: Load the page; click `Pause`, wait or click `Reset`, then click `Play`; or just let tick pass from 3 to 4 digits.
- Expected: The `Drag`, `Pause`/`Play` and `Reset` buttons stay at fixed positions.
- Actual: `Drag` moves between x=448 (tick 0, `Play`), x=466 (e.g. tick 632, `Pause`) and x=475 (four-digit tick) because the readout and button labels are variable-width and share the flow; the buttons visibly shift when the tick gains a digit and when Pause toggles to Play.

### `Drag` gives no visible response
- Steps: Click the `Drag` button.
- Expected: The control shows that the drag mode is on or off (label, pressed style, indicator).
- Actual: Nothing about the button changes after the click; no visible active/inactive state.

### Missing control groups / bare interface
- Steps: Load the page and inspect the interactive elements and screen.
- Expected: A finished playground interface with the scenario, tool/toggle and camera panel groups described by the repository map, presented coherently around the scene.
- Actual: Only three buttons (`Drag`, `Pause`, `Reset`) exist in the page and a single counter line; there are no scenarios, toggles, camera controls or panel structure.

### Scene is cramped at the bottom and unbalanced
- Steps: Load the page, let the balls settle (or click `Reset` then `Play`).
- Expected: Scene objects sit inside the view with comfortable margins and a balanced composition.
- Actual: All three resting balls sit within ~2-4 px of the bottom edge of the page, nearly clipped. The cloth is a small ~250x145 px patch in the top-left and the rest of the 1280x720 canvas is empty.

## Improvements
- Give the counter a fixed-width slot (or use `font-variant-numeric: tabular-nums`/fixed width container) and give the three buttons fixed/minimum widths so the top bar never shifts.
- Give `Drag` an explicit on/off appearance (aria-pressed styling or a label/indicator change).
- Add safe insets around the simulation so falling bodies never rest against or clip the viewport edge.
- Expose the counter as real accessible text and give the canvas scene context within a proper panel layout.
- Verify the layout at 390 px phone width; the current single-row readout plus buttons will almost certainly overflow.

## What works well
- `Pause`/`Play` toggles the label and freezes/resumes the tick counter reliably.
- `Reset` restores the initial scene and resets the tick to 0.
- The palette (dark navy background, teal cloth lines, green particles, orange pins, white bodies and text) is coherent and the scene elements are distinguishable.
