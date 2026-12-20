# Report A: check-the-panel/scenarios-at-phone-width

## Steps and results
- Step: Open http://127.0.0.1:8912/ at the configured phone-size viewport (about 390x844) to read the Scenarios controls (Preset, Reset, Replay, Slot name, Save, Saved slots, Load, Export, Import) and the top Readout.
  Result: fail (configuration gap, not a product verdict)
  Actual: The tester browser opened with a 1280x720 viewport (`Scroll: 0 of 720 in document, viewport 1280x720`), not phone width. None of the available browser tools can resize the viewport or enable touch/mobile emulation, so readability, wrapping, tap-target size and touch behavior at 390px wide could not be exercised. I continued at 1280x720 with the same controls.
- Step: Check that the Scenarios controls and the Readout are present and readable.
  Result: pass (at 1280x720)
  Actual: Readout at top-left shows `tick 981 bodies 3 particles 60 constraints 104`. One row holds Pause, Preset select, Reset, Replay, Slot name text input; a second row holds Save, Saved slots label, Saved slots select, Load, Export, Import and the file input. All labels and controls are visible without overlap at desktop width.
- Step: Enter a slot name "phone-test" in Slot name and click Save.
  Result: pass
  Actual: Saved slots select became enabled and showed "phone-test"; Load became enabled.
- Step: Click Load.
  Result: pass
  Actual: Click was accepted and the saved slot remained selected; no error or layout change.
- Step: Change Preset to "Cloth drape".
  Result: pass
  Actual: Preset changed from "Opening" to "Cloth drape" and the canvas rebuilt the scene (cloth patch, 96 particles / 172 constraints).
- Step: Click Reset, then Replay.
  Result: pass
  Actual: Reset reset the scene; Replay restarted the trace (`tick 559` and counting from a low value after being at 5866).
- Step: Click Export.
  Result: pass
  Actual: Click was accepted, no error surfaced in the page state or layout.
- Step: Inspect Import control.
  Result: pass (presence only)
  Actual: An Import file input ("Choose File / No file chosen") is present and enabled; no story context file was supplied to upload, so an actual import could not be exercised.
- Step: Check page scroll layout at the viewport.
  Result: pass (at 1280x720)
  Actual: Page does not scroll (`Scroll: 0 of 720`); header controls fit on screen.

## Bugs
- Phone-width layout untested due to environment (not a product bug): the configured browser viewport is 1280x720, so the story's 390x844 layout, touch tap targets and touch operation could not be verified. No product bug was observed at 1280x720.

## Improvements
- Configure the tester browser context for this story at 390x844 with touch/mobile emulation so the phone-width requirement can actually be checked.
- `tester_browser_text` returned "(the page body has no text)" even though labels and the Readout are visibly rendered in the screenshot; a text extractor that includes those elements would make content checks easier (tooling observation, not a product defect).

## What works well
- All Scenarios controls (Preset, Reset, Replay, Slot name, Save, Saved slots, Load, Export, Import) were present, readable and operable by click at the available width.
- Save populated and enabled Saved slots and Load with the entered name; the slot select stayed usable afterwards.
- Preset switching and Replay/Reset rebuilt and ran the scene as expected, and the header layout stayed stable throughout.
