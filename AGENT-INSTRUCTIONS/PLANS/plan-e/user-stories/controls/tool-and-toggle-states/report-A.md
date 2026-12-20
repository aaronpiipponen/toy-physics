# Report A: controls/tool-and-toggle-states

## Steps and results
- Step: Open http://127.0.0.1:8912/ and inventory the panel controls (Tools and Toggles sections, plus the state-carrying controls)
  Result: pass (recorded)
  Actual: The panel holds only three buttons: `Drag`, `Pause`, `Reset`. No Tools section and no Toggles section exist (no headings and no controls); the interactive element list contains only those three buttons, the document scroll height is 720 (equal to the viewport, so nothing is hidden below the fold) and the screenshots show nothing else in the panel. As the story instructs for this case, the Pause button was used as the reference for the pressed appearance.

- Step: Check the initial state-carrying controls on load for a pressed appearance (Drag is the only tool in the panel, so it is the selected tool)
  Result: fail
  Actual: On load the simulation is running (`Pause` label, tick counter advancing) and `Drag` renders identically to `Pause` and `Reset` (same dark fill, same border, same text; see screenshot at tick 524). No button shows a pressed/selected appearance.

- Step: Click `Pause` and check that the simulation pauses and that the paused state is shown visibly on the control
  Result: pass
  Actual: The tick counter froze at 1050 and was still 1050 on a later screenshot; the control's label changed from `Pause` to `Play`. So the paused state is shown visibly on the control itself (via the label) and the simulation did pause.

- Step: Check that the paused Pause control shows a pressed appearance (the reference the story asks for)
  Result: fail
  Actual: While paused (label `Play`, tick frozen at 1050 and again at 3747 after a second pause), the button's rendered look is unchanged from the running state and identical to `Drag` and `Reset` (same dark fill, same border, same text colour). No pressed appearance appears on the control; the only state indication is the label swap `Pause` → `Play`.

- Step: Click `Play` and check that the state indication follows the state change
  Result: pass
  Actual: The simulation resumed (tick counter advanced 1643 → 2941) and the label returned to `Pause`. Clicking `Pause` again changed the label to `Play` and froze the tick at 3747. The label indication tracks the state in both directions.

- Step: Click `Drag` and check whether the sole tool shows or changes a selection state
  Result: fail
  Actual: Clicking `Drag` changed nothing visible: the label stays `Drag`, its styling stays identical to `Reset`/`Pause`, and no other tool exists to switch selection to. There is no selected appearance to observe following a tool-selection change.

- Step: Reload the page and click `Reset`
  Result: pass (observed)
  Actual: After reload the simulation runs from a fresh state (`Pause` label, tick 524); clicking `Reset` reset the world (tick 520, cloth/ball configuration reset) and the simulation kept running with the `Pause` label. Reset carries no state and shows none.

## Bugs
### Pause control shows the paused state only by renaming itself, with no pressed appearance
- Steps: Open http://127.0.0.1:8912/, click `Pause`, compare the control with its running state and with `Drag`/`Reset`.
- Expected: The paused Pause control shows a pressed appearance on itself (the reference pressed appearance that tools and toggles should share), as the story states.
- Actual: The label changes from `Pause` to `Play`; the button's fill, border and text styling are visually identical to the running state and to `Drag` and `Reset`. No pressed appearance is shown anywhere on the control.

### Sole tool `Drag` has no selected/pressed appearance
- Steps: Open http://127.0.0.1:8912/, inspect the `Drag` button at rest; click it; compare it with the stateless `Reset` button.
- Expected: The selected tool (`Drag`, the only tool present) shows a pressed appearance on the control itself.
- Actual: `Drag` renders identically to `Reset` before and after clicking it; no selected state is visible.

## Improvements
- The build has no Tools or Toggles sections at all (not even empty ones), so the shared pressed appearance and the toggle on/off indication could not be exercised. Once those controls exist, the Pause reference should already carry the pressed appearance so both can be compared.
- Using the control's label for state (`Pause` → `Play`) mixes the next action with the current state; keeping the label stable and showing a pressed appearance would make the paused state readable the same way tools and toggles show theirs.

## What works well
- Pause/Play toggles the simulation correctly: clicking `Pause` freezes the tick counter, clicking `Play` resumes it, and the label follows the state in both directions.
- The tick counter, body/particle/constraint counts and the cloth/ball rendering were stable and responsive across repeated pause/resume, reload and reset.
- `Reset` restores the simulation to its initial state and leaves the running state consistent (`Pause` label).
