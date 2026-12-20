# Panel layout and readability at desktop and phone widths - steps

1. Open the physics playground page in a desktop-width window (about 1280 by 800).
   - Expected: the page fits the window with no horizontal scrollbar. The readout shows tick, bodies, particles and constraints together in one region. The labels and controls for **Pause**, **Preset**, **Reset**, **Slot**, **Save**, **Load**, **Export**, **Import** and **Replay** are all visible and readable, with no overlapping or clipped text. The canvas fills the remaining space and is the largest visible region.

2. Leave the **Slot** field empty and press **Save** so the error `enter a slot name` shows.
   - Expected: the notice appears in the Scenarios controls area and is fully readable without overlapping other controls. No labels are clipped, no horizontal scrollbar appears, and the canvas remains the largest visible region.

3. Reload the page in a phone-width window (about 390 by 844).
   - Expected: the page reflows with no horizontal scrollbar. The readout remains one region showing all four counters. Every label and control (**Pause**, **Preset**, **Reset**, **Slot**, **Save**, **Load**, **Export**, **Import** and **Replay**) is visible and readable, with no overlap or clipped text. The canvas remains the largest visible area.

4. Leave the **Slot** field empty and press **Save** at phone width.
   - Expected: the notice `enter a slot name` is fully visible inside the panel, wrapping if needed and not cut off or overlapping controls. No horizontal scroll appears, and the canvas remains the largest visible region.

5. At phone width, choose **Ball rain** from the **Preset** list and press **Pause**.
   - Expected: the scene rebuilds and pauses (the button reads **Play**), the readout updates to bodies 24, particles 0, constraints 0, and the layout stays clean with no new overlap, clipped text or horizontal scrolling.
