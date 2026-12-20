1. In the browser or operating system, enable the reduced-motion preference (for example the system Reduce motion setting, or the browser's emulated reduced-motion mode), then open the playground in a browser window sized to 960 by 540.
   Expected: the page loads with the simulation paused: the button reads Play and shows the pressed accent appearance, and the scene on the canvas is still.

2. Watch the tick counter for a couple of seconds without clicking anything.
   Expected: tick stays at 0 (the opening value) and does not advance while the page starts paused.

3. Look at the scene and the readout.
   Expected: the opening scene is drawn on the canvas and the body, particle and constraint counts show their opening values, with no blank canvas or zero-seeded scene.

4. Click the button that reads Play once.
   Expected: the scene starts moving, the tick counter begins advancing, and the button changes to Pause with the ordinary unpressed appearance.

5. Pause the simulation again, then reload the page with reduced motion still enabled.
   Expected: the page again loads paused with Play and the pressed appearance, and tick again stays at 0 until Play is clicked.
