# Report A: use-the-tools/add-and-erase-a-body

## Steps and results
- Step: Loaded the playground and read the initial state.
  Result: pass
  Actual: Readout showed `tick 722 bodies 3 particles 60 constraints 104`; the canvas showed the cloth patch and three existing solid circles.
- Step: Selected Add body and clicked the open canvas at (700, 350) while the simulation was running.
  Result: pass
  Actual: The bodies counter rose from 3 to 4. A fourth solid white circle appeared at x ≈ 700, fell under gravity, and came to rest on the canvas floor between the existing right-hand body and the right edge.
- Step: Selected Erase and clicked the newly added circle at (700, 702).
  Result: pass
  Actual: The circle disappeared and the bodies counter dropped from 4 to 3. The three original bodies, cloth, particles and constraints count remained unchanged.
- Step: Paused the simulation, selected Add body and clicked the open canvas at (600, 400).
  Result: pass
  Actual: The tick stayed at 5299 and the bodies counter rose from 3 to 4. A solid white circle was drawn centred exactly on the pointer at (600, 400).
- Step: While still paused, selected Erase and clicked that circle at (600, 400).
  Result: pass
  Actual: The circle vanished and the bodies counter returned from 4 to 3, with the tick still at 5299 and no other object affected.
- Step: Resumed the simulation.
  Result: pass
  Actual: The Pause button changed back to Play (simulation running) and the bodies counter remained at 3.

## Notes
- Viewport limitation / ambiguity: The supplied visual-browser session reported a fixed 1280×720 viewport and exposed no viewport-resize or device-emulation action. I therefore tested the interaction at 1280×720, not at phone width; phone layout and touch input remain unverified.

## What works well
- Add body places a solid circle exactly at the pointer when the simulation is paused, making the placement easy to verify.
- Adding and erasing both update the bodies counter immediately, and erasing the added body leaves every other body, particle and constraint untouched.
- The same add-then-erase flow also works while running: the added body visibly falls into the scene and can be erased after it settles.
