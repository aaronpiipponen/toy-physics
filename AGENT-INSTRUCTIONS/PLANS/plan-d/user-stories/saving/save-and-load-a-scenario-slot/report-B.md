# Report B: saving/save-and-load-a-scenario-slot

## Steps and results
- Step: 1. Choose Ball Rain from the Preset menu, let it run for a couple of seconds, then press Pause.
  Result: pass
  Actual: Ball Rain ran (observed tick 509 rising, 60 bodies, 0 particles). After pressing Pause the button read Play, tick stopped at 760 on two successive readings, and counters showed 60 bodies / 0 particles. Noted tick 760.

- Step: 2. Type `user test ball rain` in the Scenario name field and press Save.
  Result: pass
  Actual: Status area read `saved scenario "user test ball rain"`. Tick remained 760.

- Step: 3. Choose Opening from the Preset menu so a different scene is showing.
  Result: fail
  Actual: Opening scene replaced Ball Rain with counters 3 bodies / 60 particles as expected, but it did not run: the button still read Play and tick stayed at 0 on successive readings (paused state carried over from Ball Rain), contrary to the expected "the scene runs".

- Step: 4. Leave `user test ball rain` in the Scenario name field and press Load.
  Result: pass
  Actual: Status area read `loaded scenario "user test ball rain"`. Ball Rain returned (60 bodies, 0 particles, balls visible settled along the floor in the screenshot), and tick showed the saved value 760 from step 1.

- Step: 5. Watch the returned scene without pressing anything.
  Result: pass
  Actual: Scene stayed paused — tick stayed at 760 and button still read Play on successive readings.

- Step: 6. Press Play.
  Result: pass
  Actual: Button changed to Pause and the tick resumed rising (760 → 1209 on the next reading).

## Bugs
### Opening preset does not run after switching from a paused scene
- Steps: Pause Ball Rain (step 1), then choose Opening from the Preset menu (step 3).
- Expected: The Opening cloth scene replaces Ball Rain and runs, with 3 bodies and 60 particles.
- Actual: Opening loads (3 bodies, 60 particles, tick 0) but remains paused with the button reading Play; tick does not rise until Play is pressed.

## Improvements
- After Load, the Preset menu still showed "Opening" (the preset chosen in step 3) even though the loaded Ball Rain scene was displayed. Updating the preset selector on load (or choosing a neutral/auto state) would avoid suggesting Opening is currently showing.
