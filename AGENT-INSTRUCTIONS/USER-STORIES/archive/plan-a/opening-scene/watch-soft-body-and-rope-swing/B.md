# Watch the soft body and rope hang and swing in the wind

## Steps

1. Open the playground page in the browser at the address the tester session is configured to load, and let the scene run for a few seconds.
   - Expected: the opening scene is animating on the canvas. Cloth patches, falling circles, a loop-shaped soft body and a short rope are visible.

2. Find the soft body in the lower part of the canvas, to the left of centre.
   - Expected: the soft body appears as a closed ring of particles joined by constraint lines. Its topmost particle stays at a fixed point, and the ring below it hangs, tilts and swings toward the right side of the canvas in the wind. The ring stays closed as it moves.

3. Find the rope near the lower-left of the canvas, just left of the soft body's area.
   - Expected: the rope appears as a short chain of particles joined end to end. Its upper end stays fixed near the top of the chain, and the remaining particles trail down and toward the right in the wind.

4. Watch the soft body and rope continuously for about ten seconds.
   - Expected: both keep swinging and swaying to the right and back without flying off the canvas, passing through the floor, or losing their loop and chain shapes. The rope's free lower end moves more than its pinned upper end.

5. Use Pause, then Play, while watching the wind-blown items.
   - Expected: while paused, the soft body and rope hold their current positions; after Play, both continue swinging toward the right in the wind.
