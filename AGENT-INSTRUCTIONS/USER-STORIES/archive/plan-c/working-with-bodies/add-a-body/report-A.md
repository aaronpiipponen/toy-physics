# Report A: working-with-bodies/add-a-body

## Steps and results
- Step: Opened the playground and inspected the initial scene and header counters.
  Result: pass
  Actual: The scene showed an existing cloth patch and three circles. The header read `tick 307 bodies 3 particles 60 constraints 104`, and included an `Add body` button.

- Step: Clicked `Add body` to select the add-body tool.
  Result: pass
  Actual: The `Add body` button was available and clickable among the tool buttons in the header.

- Step: Clicked in empty space at approximately (800, 300) in the playground to place a new body.
  Result: pass
  Actual: A new white circular body appeared and the body counter increased from 3 to 4. Particle and constraint counts remained `60` and `104`.

- Step: Watched the newly added body join the scene.
  Result: pass
  Actual: The new body fell under gravity and came to rest on the floor at the lower right. A later screenshot still showed `bodies 4`, with the added circle resting alongside the original three circles.

## What works well
- Adding a body in empty space works through the `Add body` tool and placement click.
- The body counter reflects the addition immediately (`bodies 3` to `bodies 4`).
- The added body behaves naturally, falling and settling on the floor with the existing bodies.
