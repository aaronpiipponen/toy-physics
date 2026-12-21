# Report B: control-states/controls-show-visible-focus

## Steps and results

- Step: Set the browser to a desktop viewport of about 960x540, opened http://127.0.0.1:8911/ and pressed Tab.
  Result: pass (with a note on viewport)
  Actual: The browser tools available to this tester have no viewport-resize control, so the page ran at the session default of 1280x720 instead of 960x540. At that size Tab moved focus to Pause, and a purple outline appeared around the Pause button, offset slightly outside its edge (observed as a distinct ring outside the button bounds in the screenshot), clearly visible against the side panel and distinct from the neutral resting fill. Reset had no outline.
- Step: Pressed Tab once more.
  Result: pass
  Actual: Focus moved to Reset; Reset showed the same purple outline and the outline on Pause disappeared.
- Step: Pressed Shift+Tab.
  Result: pass
  Actual: Focus returned to Pause; the outline reappeared on Pause and disappeared from Reset.
- Step: With Pause focused, pressed Enter.
  Result: pass
  Actual: The button label changed to "Play" and switched to its pressed lavender/accent fill, and the purple focus outline remained visible around it. The readout tick stayed at 4433 across two screenshots taken several seconds apart, confirming the scene froze.
- Step: Pressed Space to resume, moved focus to Reset with Tab, then activated Reset with Enter.
  Result: pass
  Actual: Space switched the button back to "Pause" with its neutral fill and the scene resumed (tick advanced from 4433 to 5727). Tab moved the purple outline to Reset and removed it from Pause. Activating Reset rebuilt the opening scene (tick dropped to 748 and the layout returned to the initial cloth/scene state) while the focus outline stayed visible on Reset throughout.

## Bugs
None observed.

## Improvements
- None for the product. (Tooling note for the test harness: the visual-browser tool set could not set the requested 960x540 viewport, so the focus visuals were only exercised at 1280x720.)

## What works well
- The focus outline is clearly visible on both buttons, is visually distinct from the resting and pressed fills, and tracks Tab, Shift+Tab and activation precisely.
- Keyboard activation via Enter and Space toggles Pause/Play, and the focused pressed state keeps its outline without being hidden.
- Reset via keyboard rebuilds the opening scene while retaining the focus outline.
