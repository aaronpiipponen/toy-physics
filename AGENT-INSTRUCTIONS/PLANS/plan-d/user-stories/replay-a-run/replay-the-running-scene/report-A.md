# Report A: replay-a-run/replay-the-running-scene

## Steps and results
- Step: Opened http://127.0.0.1:8912/ in the visual browser and looked at the canvas and readout.
  Result: pass
  Actual: The "Opening" preset was selected and a scene was running on the canvas. The readout showed "tick 505"; a second read a few seconds later showed "tick 1151", so the tick was climbing. A Replay button is present beside the Preset selector, Reset and the other toolbar controls. The page has no visible "Scenarios" heading; Replay is in the top toolbar row.
- Step: Clicked Replay while the run was playing (tick 1151 the last read before the click).
  Result: pass
  Actual: The next readout was "tick 448" and the run kept climbing from there (a later read, before pausing, showed 1447). The button still read "Pause", so the run stayed playing, and the preset selector still showed "Opening". Read latency is several seconds, so the playing-mode replay could not be caught at tick 0 itself; the reset to exactly 0 is shown in the paused step below.
- Step: Clicked Pause.
  Result: pass
  Actual: The button changed to "Play" and the tick froze at 1447; two reads several seconds apart both showed "tick 1447".
- Step: Clicked Replay while paused.
  Result: pass
  Actual: The readout showed "tick 0" and a later read still showed "tick 0" (it did not tick while paused). The button still read "Play", so the paused state was kept. The canvas showed the starting arrangement: the cloth at the top-left and the three balls up in the air above it (at roughly (203,172), (320,133) and (420,214)), instead of resting on the floor where they end up later in the run.
- Step: Clicked Play to resume after the paused replay.
  Result: pass
  Actual: The tick climbed from 0 (next read 465), the balls fell and settled on the floor, and the run carried on from the replayed starting arrangement.
- Step: Switched the Preset selector to "Cloth drape" while playing (setup for the next step).
  Result: pass
  Actual: The preset run restarted: readout "tick 505 bodies 0 particles 96 constraints 172", cloth mid-drop.
- Step: Clicked Replay while playing on the "Cloth drape" preset.
  Result: pass
  Actual: The last read before the click was "tick 505" (taken several seconds before the click, so the tick was higher by the time of the click); the read after the click showed "tick 763" and climbing. The tick had therefore dropped back and was climbing again from zero. The preset selector still showed "Cloth drape" and the run stayed playing.

## Improvements
- The tick readout has no reserved width: as its digits grow, the toolbar buttons shift right (the Pause button sat at x=448 with "tick 0", x=466 with a 3-digit tick and x=475 with a 4-digit tick). Giving the readout a fixed width would keep the controls still under the pointer.
- The page body exposes no text to the browser's text reader even though the tick readout is visible on the page; it appears to be drawn on the canvas. A DOM text readout would be selectable and readable by assistive tech, and would let a user copy "tick 0" to confirm a replay.
- The story names a "Scenarios section" with a Replay button; on the page there is no such heading and Replay sits in the top toolbar beside the Preset selector. If the requirements name a Scenarios group, the layout does not show it.

## What works well
- Replay while playing sent the running preset back to its start and let it continue: tick fell from 1151 to 448 and kept climbing, the run stayed in the playing state and the preset stayed "Opening".
- Replay while paused went to tick 0 and to the visible starting arrangement (balls in the air above the cloth), stayed at tick 0 and kept the paused state; Play then continued the run from tick 0 through the normal settling.
- Replay worked the same way on a second preset ("Cloth drape"): the tick dropped and climbed again from zero without changing the selected preset.
