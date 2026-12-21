# Report A: finished-presentation/finished-look-at-phone-width

## Steps and results
- Step: Open `http://127.0.0.1:8911/` as a phone user and view the page at phone width.
  Result: fail (test could not be executed visually)
  Actual: The visual browser opened at a fixed 1280x720 viewport and exposes no viewport resize or device-emulation control. Keyboard attempts to change zoom/device mode (`Ctrl`+`+`/`-`, `F12`, `Ctrl+Shift+M`) did not change the reported viewport, so I could not obtain a rendered phone-width view. The phone-width findings below come from the phone layout the product itself serves (its stylesheet and world setup), combined with the desktop render.
- Step: Check the phone-width layout rules the page serves at widths up to 600 px.
  Result: fail
  Actual: The page keeps a two-column side-by-side layout at `max-width: 600px`, giving the panel `32vw` and the scene `1fr`. At a 390x844 phone viewport that is a 124.8 px panel and a 265.2 px canvas. The opening scene is built from fixed coordinates independent of the canvas width, so the cloth starts at x=120 and runs to x=400, and the circles start at x=200, 320 and 420. Most of the cloth and two of the three circles begin outside the 0-265 px canvas; the non-pinned cloth columns and bodies are later clamped to the right boundary (x=265) and bunch up along the stage's right edge. See Bugs.
- Step: Operate Pause and Reset in the available desktop viewport.
  Result: pass (desktop only; not a phone-width verification)
  Actual: Pause became Play and showed the pressed accent, Play resumed, and Reset restored tick 0 with bodies 3, particles 60 and constraints 104. The readout values agreed with the opening scene.

## Bugs
### Phone-width scene is cropped and collapses against the right edge
- Steps: Load the page at a 390 px phone width, or resize the running page to that width. The stylesheet switches to `panel 32vw / scene 1fr`, making the canvas about 265 px wide. The opening scene is still placed at fixed world coordinates: the 10-column cloth spans x=120 to x=400 and the three circles start at x=200, x=320 and x=420.
- Expected: The whole opening scene fits the phone stage and stays readable, with all bodies inside the resized world.
- Actual: Only the left half of the cloth is visible and two circles start off-canvas. Because collision clamping pulls non-pinned cloth particles and bodies to `world.width` while pinned cloth points are not clamped, the right side of the cloth and the outer circles pile up as a vertical strip at x=265 along the canvas edge. This makes the scene unreadable at the primary phone width and looks broken, not finished.

### Empty Tools and Camera groups leave the panel looking unfinished
- Steps: Open the page at the available desktop viewport and read the panel sections; the same sections are shown under the phone-width media rule.
- Expected: Every visible section heading has controls to operate, or empty sections are omitted.
- Actual: "Tools" and "Camera" appear as headings followed by divider lines and blank space. Only "Toggles" holds a control (Pause) and only "Scenarios" holds a control (Reset). At phone width the panel reserves about a third of the screen while two of its named groups contain nothing, which reads as placeholder markup rather than a finished panel.

## Improvements
- Scale or fit the seeded world to the current canvas instead of using fixed desktop coordinates, so the cloth and circles stay visible and intentional at every width and after a resize.
- Remove the "Tools" and "Camera" headings until those groups have controls, or hide empty groups in the phone layout.
- Give the scene a more deliberate phone composition: at phone width the stage is tall and narrow while the opening scene is an off-centre desktop layout; fitting or framing the seeded world would make it read clearly at a glance.
- Test harness: add a way for the user-tester browser to set a phone viewport (or expose an explicit resize/emulation tool) so the rendered phone-width page can be verified directly rather than inferred from the served layout rules.

## What works well
- At 1280 px, the panel is visually distinct from the canvas, labels and counters are readable, and there is no horizontal scrolling.
- Pause/Play visibly changes state and label, and Reset returns the seeded world and readout to tick 0 with the expected counts.
- The phone rules already cap the panel at 32vw, keep text at 12 px and keep controls at 40 px tall, which is a sensible base for a compact phone side panel even though the scene itself breaks.
