# Report B: working-with-bodies/erase-the-added-body

## Steps and results
- Step: Open the playground, noted `bodies` counter (3, with 3 opening circles at the floor and the cloth), selected the **Add body** tool, and pressed once on an empty spot (upper-right area around 900,250).
  Result: pass
  Actual: A new circle appeared at the press location and the counter rose to `bodies 4`.

- Step: Watched the new circle settle on the floor, clear of the other circles.
  Result: pass
  Actual: The added circle came to rest on the floor at the right side (around x≈900), well separated from the three opening circles on the left-mid floor, and stayed still there.

- Step: Selected the **Erase** tool and pressed on the added circle.
  Result: pass
  Actual: The pressed (right-hand) circle disappeared immediately. The other three circles and the cloth remained visible and unchanged.

- Step: Read the `bodies` counter again.
  Result: pass
  Actual: The counter was back to `bodies 3`, down one from step 2's 4, matching the total without the added circle.

- Step: Watched the scene for a few more seconds (tick advancing).
  Result: pass
  Actual: Tick kept advancing (5334 → 5540 between successive screenshots), the remaining circles and cloth stayed in place, the erased circle did not reappear, and nothing was left behind where it had rested.

## What works well
- Add body, settle, and Erase all behaved exactly as described, with the `bodies` counter tracking each change (3 → 4 → 3).
- Erasing removed only the pressed circle; the rest of the scene was untouched.
