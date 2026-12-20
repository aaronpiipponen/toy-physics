# B: Camera, Pause and Reset by touch on a phone

1. Open the playground at the address given for this run in a phone-size viewport about 390 by 844 pixels, using touch input if the browser offers it. Look at the scene, the Camera section, the Pause button and Reset.
   Expected: the six camera buttons are on screen and tappable, as are Pause and Reset. The scene shows the hanging cloth and bouncing round bodies, and the Readout tick is climbing.

2. Tap Pan left once, then tap Pan right once.
   Expected: Pan left shifts the whole scene to the right by about 60 pixels. Pan right shifts it back to the left by about 60 pixels, returning it to its original place.

3. Tap Pan up once, then tap Pan down once.
   Expected: Pan up shifts the scene down by about 60 pixels, and Pan down shifts it back up, returning it to its original place.

4. Tap Zoom in twice, then tap Zoom out twice.
   Expected: each Zoom in tap enlarges the scene about the centre of the canvas by about 25%, and each Zoom out tap shrinks it back. After two of each, the scene is back at its original size and framing. The page itself does not zoom or scroll during any of these taps.

5. Tap Pause.
   Expected: the Pause button's label changes to Play. The tick stops at a fixed number and the scene freezes in place.

6. Wait two seconds, then tap Play.
   Expected: the label returns to Pause and the tick starts climbing again from where it stopped, with the scene moving again.

7. Tap Pan left twice and Zoom in once so the view is shifted and enlarged. Then tap Reset.
   Expected: the view returns to the default framing, with the cloth back in the upper left at its normal size. The opening scene is rebuilt and the Readout shows 3 bodies, 60 particles and 104 constraints with the tick near zero and climbing.

8. Look over the page once more.
   Expected: the page still fits the screen width with no horizontal scroll, the canvas is still visible, and no tap or swipe has scrolled or zoomed the page.
