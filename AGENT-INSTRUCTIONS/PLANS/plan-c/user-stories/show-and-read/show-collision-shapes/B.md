# B: Show and hide collision shapes

1. Open the playground at the address given for this run in a desktop browser window and look at the round bodies.
   Expected: the scene shows the cloth patch and three round bodies as plain filled shapes with no extra outline around them. Collision shapes is in the Toggles section.

2. Click Collision shapes.
   Expected: a contrasting outline appears around every round body. The outlines follow their bodies as they fall and bounce, staying aligned with each body's edge. The cloth dots do not get outlines.

3. Click Add body in the Tools section and click an empty spot on the canvas to place a new body.
   Expected: the new body also gets the outline around it, and the outline follows the new body as it falls and bounces.

4. Click Collision shapes again.
   Expected: every outline vanishes at once while the bodies keep moving normally.

5. Click Collision shapes a third time, then click Reset.
   Expected: the outlines reappear around all bodies when Collision shapes is clicked on. After Reset the opening scene is rebuilt with its three bodies, and every body still shows its outline. Click Collision shapes once more to leave the outlines hidden.
