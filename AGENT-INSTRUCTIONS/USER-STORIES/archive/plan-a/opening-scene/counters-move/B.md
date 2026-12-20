# The readout counters show the opening scene and keep moving

1. Open the playground page at http://127.0.0.1:8911/ and let the scene appear.
   Expected: the page loads with a live scene on the canvas and four labelled counters in a row above it: tick, bodies, particles and constraints.

2. Read the four counters.
   Expected: the bodies counter shows 3, the particles counter shows 95 and the constraints counter shows 151. These match what is on the canvas: three falling circles, the two cloth patches with their hanging loop and rope, and the links joining the particles.

3. Note the tick counter's value, wait a couple of seconds without pressing anything, then read it again.
   Expected: the tick value is a larger number than before and has kept climbing steadily while the scene ran, rather than staying at 0 or at its earlier value.

4. Watch the scene and the counters together for a few more seconds.
   Expected: the tick counter keeps advancing as the cloth, soft-body loop and rope move. The bodies, particles and constraints counters stay at 3, 95 and 151, since nothing is added or removed, and no counter shows a blank or a negative value.
