# Report A: check-the-panel/scenarios-at-desktop-width

## Steps and results
- Step: Open http://127.0.0.1:8912/ in a 1280x720 desktop viewport and inspect the Scenarios controls.
  Result: pass
  Actual: All nine controls are present and visible: Preset (select, showing "Opening"), Reset, Replay, Slot name (text input), Save, Saved slots (select, disabled and 22x19 while empty), Load (disabled), Export and Import (label + file input). They occupy two rows at the top of the page with no overlap or clipping; the rightmost control (Slot name input) ends at x=1256, inside the 1280px viewport.
- Step: Type a slot name ("desktop-test-slot") into Slot name and click Save; inspect the Saved slots select and the row layout.
  Result: pass
  Actual: Saved slots becomes enabled and lists "desktop-test-slot" at 158x19; Load becomes enabled; Load, Export, Import and the file input shift right but stay on the same row and fit (file input ends at x=929). No overlap or clipping.
- Step: Save a much longer slot name ("another-extremely-long-slot-name-for-testing-overflow-1234567890") and inspect the layout.
  Result: fail
  Actual: Saved slots select widens to 534px (driven by the longest option text). Row 2 then no longer fits: the row wraps, and the "Import" label stays at the end of row 2 (x≈960) while its file input ("Choose File / No file chosen") drops to the left of a third row (x=14, y=92). The label and its control are separated. The option text is also cut off inside the select ("...123456" for "...1234567890").

## Bugs
### Long slot names widen the Saved slots select and break the Import label/control pairing
- Steps: At 1280x720, save a slot named "a-rather-long-slot-name-for-layout-test", then type "another-extremely-long-slot-name-for-testing-overflow-1234567890" in Slot name and click Save.
- Expected: The Saved slots select keeps a bounded width (long option text truncated), the controls remain on two clean rows, and the "Import" label stays next to its file input.
- Actual: The select grows to 534px, row 2 overflows, "Import" remains at the end of row 2 while the "Choose File" input wraps to the left of a new third row, leaving the label detached from its control. The option text is clipped mid-name in the select.

### Saved slots select collapses to a 22x19 stub when empty and has no width bound
- Steps: Open the page with no saved slots and look at the control between "Saved slots" and "Load"; then save slots of different name lengths.
- Expected: A select of stable, sensible width that clearly reads as a dropdown and shows (or truncates) a slot name cleanly.
- Actual: Width is content-driven with no minimum or maximum: 22x19 when empty (an almost invisible stub), 158px after "desktop-test-slot", 334px after the 39-char name, 534px after the 66-char name.

## Improvements
- The tick/bodies/particles/constraints readout at the top-left shares the flow with the buttons, so the whole first row shifts horizontally whenever a digit is added ("Pause" moved from x=466 at tick 451 to x=475 at tick 2869). Giving the readout a fixed-width slot would stop the controls jittering.
- No visible "Scenarios" heading or grouping is shown for these controls; they read as an unlabeled top toolbar. A group label would make the section match the story's description.
- Slot-name text input is fixed at 178px; long names scroll inside it without indication. That is normal input behaviour, but a title/tooltip or slightly wider field would help.

## What works well
- At default state and with ordinary slot names, every control (Preset, Reset, Replay, Slot name, Save, Saved slots, Load, Export, Import) fits on two rows with consistent gaps, correct baseline alignment, and no clipping or overlap at 1280x720.
- All controls carry visible text labels ("Preset", "Slot name", "Saved slots", "Import"), and disabled states (empty Saved slots select, Load) are clearly presented.
- Saving a slot correctly enables Saved slots and Load, and selects the saved name cleanly.
