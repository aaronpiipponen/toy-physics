# Report B: check-the-panel/scenarios-at-phone-width

## Steps and results
- Step 1: Open the playground at http://127.0.0.1:8912/ in a phone-size viewport (about 390x844) with touch input and look over the page from top to bottom.
  Result: fail (verification blocked by the available browser)
  Actual: The tester browser opened the page at a fixed 1280x720 desktop viewport and exposes no viewport-resize, device-emulation or touch-input control (Control+= produced no zoom change and the reported viewport stayed 1280x720). At 1280x720 the page fits with no horizontal scrollbar, and all labels Preset, Reset, Replay, Slot name, Save, Saved slots, Load, Export, Import are fully readable on two tidy rows with no overlap or clipping. However the measured control sizes are below the expected tappable target: Pause/Reset/Save/Load are 33 px tall, Replay/Export 33 px tall, the Preset select 19 px tall, the Slot name input 21 px tall, the Saved slots select 19 px tall and the Import file input 21 px tall, all under the expected ~40 px. Phone-width wrapping and touch behaviour could not be observed.
- Step 2: Look at the Readout counters at the top of the page.
  Result: pass at desktop width (phone width not verifiable)
  Actual: At 1280x720 the readout shows `tick 590 bodies 3 particles 60 constraints 104` on one line with no clipping or wrapping. Phone-width behaviour could not be checked.
- Step 3: Tap the Preset selector and choose Ball rain.
  Result: pass
  Actual: Selecting Ball rain changed the selector to "Ball rain" and the scene to falling circles. The readout showed `tick 477 bodies 24 particles 0 constraints 0`, matching the expected 24 bodies, 0 particles and 0 constraints; tick was climbing. Note: clicking the option in the native dropdown popup did not select it; opening the select and using ArrowDown then Enter did, which is normal native-select behaviour.
- Step 4: Tap Reset.
  Result: pass (restart confirmed indirectly)
  Actual: Clicking Reset restarted the Ball rain scene; the balls were back at their initial drop positions and the readout showed `tick 442 bodies 24 particles 0 constraints 0`. Tick zero itself was not captured because of tool latency between calls, but the scene had clearly restarted and kept running.
- Step 5: Look at the whole page again.
  Result: pass at desktop width (phone width not verifiable)
  Actual: At 1280x720 the canvas fills the remaining page area and is the largest region; the controls sit above it and do not cover the canvas; no control or label overlaps another or spills outside the viewport, and the page does not scroll (0 of 720).

## Bugs
### Scenarios controls are shorter than the expected 40 px tap height
- Steps: Open http://127.0.0.1:8912/ and inspect the sizes of the Scenarios controls and the other top controls.
- Expected: Each control is comfortably tappable, at least about 40 pixels tall.
- Actual: Buttons (Pause, Reset, Replay, Save, Load, Export) report 33 px height; the Preset select 19 px, Saved slots select 19 px, Slot name input 21 px and Import file input 21 px. (Measured at the 1280x720 desktop viewport; phone-width styling could not be checked.)

## Improvements
- Add a way for the tester browser to set a phone-size viewport (about 390x844) and touch input, otherwise phone-width stories cannot be verified.
- Raise control heights to at least ~40 px so the Scenarios controls are comfortably tappable.

## Ambiguities
- The run gave no CLI commands and the visual browser opened at a fixed 1280x720 viewport with no resize or touch option, so the phone-width (390x844) layout, touch input and horizontal-overflow expectations of Steps 1, 2 and 5 could not be exercised; those checks were done at 1280x720 only.

## What works well
- Preset selection to Ball rain works and the readout matches 24 bodies, 0 particles, 0 constraints, with tick climbing.
- Reset restarts the Ball rain scene and the simulation keeps running.
- At desktop width all labels are fully readable, the controls wrap into neat rows, nothing overlaps or clips, and the canvas remains the dominant visible area below the controls.
