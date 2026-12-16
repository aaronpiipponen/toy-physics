# Report A: opening-scene/counters-advance

## Steps and results
- Step: Opened http://127.0.0.1:8912/ in a desktop-width (1280x720) window and took screenshots / page text repeatedly while the scene played.
  Result: pass
  Actual: The top shows `tick`, `bodies`, `particles`, `constraints` beside Pause and Reset. Tick advanced across samples (e.g. 731, then 908, then after later observations 1174), while the scene was playing. Bodies stayed at 3, particles at 60 and constraints at 104 throughout.
- Step: Compared the counts with what is visible on stage.
  Result: pass
  Actual: Three white circles are visible at the bottom of the stage, matching `bodies 3`. The cloth patch is a grid of 10 columns x 6 rows of purple particle dots (60), matching `particles 60`. Its visible links are 6 rows x 9 horizontal (54) plus 5 x 10 vertical (50) = 104, matching `constraints 104`.
- Step: Clicked Pause and sampled the page text twice; then clicked Play to resume.
  Result: pass
  Actual: While paused (button changed to Play) tick stayed fixed at 756 across both samples with bodies/particles/constraints unchanged. After clicking Play, tick had advanced again (1174 on the next sample) with the same 3 / 60 / 104 counts.
- Step: Clicked Reset and observed the counters on the restarted scene.
  Result: pass
  Actual: Tick restarted and advanced again (480, then 574 and 732 on successive screenshots), and the counts remained bodies 3, particles 60, constraints 104, matching the same three circles and cloth grid visible after the reset. By the first screenshot obtainable after each load/reset (tool latency of several seconds, tick already in the mid-hundreds) the circles had reached the floor, so the brief initial fall itself was not captured mid-air; at every observable tick the counts matched the visible objects.

## What works well
- Tick keeps advancing while the scene plays and freezes exactly when paused, then resumes advancing on Play.
- Bodies (3), particles (60) and constraints (104) all match the circles and cloth actually visible on stage, and stay stable across playing, pausing and resetting.
