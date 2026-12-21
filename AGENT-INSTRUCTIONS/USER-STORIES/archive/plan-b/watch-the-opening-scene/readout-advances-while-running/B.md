# Readout advances while running

1. Read the four counters in the header: tick, bodies, particles, constraints.
   Expected: every counter shows a whole number. bodies shows 3, matching the three solid circles on the canvas; particles shows 60, matching the violet dots of the cloth patch; constraints shows 104, matching the links between those dots. tick shows a whole number above zero shortly after the page opens.

2. Leave the page untouched for a few seconds, then read the tick counter again.
   Expected: tick has increased a lot: it climbs quickly while the scene plays, on the order of a hundred ticks for each second that passes. The other three counters are unchanged: bodies 3, particles 60, constraints 104.

3. Click Reset once, read the readout right away, and look at it again a moment later.
   Expected: tick has dropped back to a low number near zero and is climbing again; it is far lower than the value read before the reset. The other counters still show bodies 3, particles 60 and constraints 104, and the canvas shows the opening layout with the three circles back above the floor and the cloth hanging from its top row.

4. Watch the readout for a few more seconds without touching anything.
   Expected: tick keeps climbing steadily with no long pause or freeze, and bodies, particles and constraints stay at 3, 60 and 104.
