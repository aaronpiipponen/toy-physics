# Pause shows its pressed state - detailed steps

1. Set the browser viewport to a desktop size, about 960 pixels wide and 540 pixels tall, and open the playground at the address the tester session is configured to load.
   - Expected: the scene is running and the tick is climbing. The button in the Toggles section reads Pause and has a neutral resting look: dark blue-gray fill, light text and a thin muted border. Reset has the same neutral look.

2. Note the appearance of the Pause button, then select it.
   - Expected: the scene stops moving and the tick stops changing. The button now reads Play and is visibly pressed on the control itself: it switches to a bright purple accent fill with dark text and a matching purple border, clearly different from the neutral look of Reset.

3. Wait a couple of seconds and compare Play with Reset.
   - Expected: Play keeps its pressed accent for as long as the scene is paused, and the accent stays distinct from Reset's resting style and from the panel background. The label Play is easy to read against the pressed fill.

4. Select Play.
   - Expected: the scene moves again and the tick continues from where it stopped. The button reads Pause again and returns to its neutral resting look, matching Reset.

5. Select Pause once more, then select Reset.
   - Expected: Pause freezes the scene and shows the pressed accent while reading Play; Reset rebuilds the opening scene near tick 0; the paused button keeps its pressed accent and the tick stays near 0.
