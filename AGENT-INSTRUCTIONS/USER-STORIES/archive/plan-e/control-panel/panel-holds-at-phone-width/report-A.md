# Report A: control-panel/panel-holds-at-phone-width

## Steps and results
- Step: Open http://127.0.0.1:8911/ and narrow the page to phone width.
  Result: fail (blocked by the test environment, not by the product)
  Actual: the visual browser exposes no viewport-resize or device-emulation control and stayed fixed at 1280x720 (Ctrl+Minus / Ctrl+Equal had no effect on the layout or the reported viewport). Phone-width rendering could not be exercised.
- Step: Judge the layout at the only width available (1280x720).
  Result: pass (desktop width only; not the story's phone condition)
  Actual: panel (~300px) sits beside the scene (~980px), every label and counter is whole and right-aligned, no sideways scroll (Scroll: 0 of 720, viewport 1280x720), Pause and Reset are reachable.
- Step: Click Pause, then read the counters twice.
  Result: pass
  Actual: button label changed Pause -> Play; tick froze at 12064 across both reads (fps keeps reporting 60/61, tick and step ms stay fixed).
- Step: Click Reset while paused.
  Result: pass
  Actual: tick returned to 0 and the bodies returned to their starting positions (screenshot confirmed); button stayed on "Play" while paused.
- Step: Read the served stylesheet at http://127.0.0.1:8911/style.css for the narrow-width rule (static evidence only).
  Result: pass (cannot substitute for a rendered phone-width run)
  Actual: `@media (max-width: 600px)` sets `body { grid-template-columns: minmax(0, 32vw) minmax(0, 1fr); }`, `.panel { padding: 10px 6px; }`, `.counter, .panel-label { font-size: 12px; }`. `.counter` has `white-space: nowrap`; `.panel` and `.stage` have `min-width: 0`. At 390px the panel is ~125px (content ~113px) beside a ~265px canvas, and the widest readout row ("constraints" + "104", ~90-92px at 12px) fits. At 320px the content width drops to ~90px, so that row is borderline.

## Ambiguity and test gaps
- The story requires judging at phone width, but no tool in this session can change the browser viewport width (fixed at 1280x720) or emulate a device. The phone-width judgement below rests on the 1280 rendering plus a static reading of the `max-width: 600px` CSS rule, not on a rendered phone-width page.

## Improvements
- Test environment: provide a viewport-resize or device-emulation option for the visual browser so phone-width stories can be verified by rendering.
- Product (inferred from CSS, not observed rendered): below ~360px the 32vw panel squeezes its content to ~90px and the "constraints" counter (~92px, nowrap) is likely to clip or overflow. A slightly wider panel share or a smaller counter font under ~360px would keep every counter whole at the narrowest phone widths.

## What works well
- At 1280x720 the panel sits beside the scene, counters and labels render whole, and there is no horizontal scroll.
- Pause changes to Play and freezes the simulation tick; Reset returns tick to 0 and restores the initial bodies; both buttons span the panel width and stay reachable.
- The `max-width: 600px` rule keeps the panel beside the scene at 32vw with the canvas as the larger 1fr area, keeps counters on one line (`white-space: nowrap`) and prevents grid overflow with `min-width: 0` on `.panel` and `.stage`.
