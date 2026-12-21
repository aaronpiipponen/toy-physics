## Phase B1 - Rigid bodies in the step core

**Status:** done.
**Gate level:** standard.

**Frozen contract:**
- One circle maker and one body step exist. `makeFallingCircle` in `js/bodies.js` keeps its five-argument signature and returns a rigid circle that adds `angle`, `angularVelocity`, `mass` and `inertia` to the starting fields; an unknown material throws. Mass is density times the disc area and inertia is one half times mass times radius squared.
- Every body integrates as a rigid body through `stepRigidBodies(world, dt)` in `js/bodies.js`, called where `stepWorld` ran `stepFallingBodies`. `stepFallingBodies` does not exist. Each substep runs particle integration, `pullGrab`, `stepRigidBodies`, `solveClothConstraints`, `collideParticles` and `collideBodies`.
- `stepRigidBodies` applies `settings.gravityY` and `settings.damping` to linear and angular velocity, advances position and angle, then resolves the floor contact. The floor contact applies friction 0.4 and restitution 0.2 with a rest threshold of 1 unit per second of rebound speed, clamps the circle one radius above `world.height`, and couples the friction impulse to angular velocity through the contact point.
- `bodyOutline` returns the circle outline `{ kind: "circle", center, radius }`. `wakeBody` and `world.grab` keep their contracts, `pullGrab` wakes a grabbed body and never sets its position, and `collideBodies` keeps clamping bodies inside the side walls.
- `check.mjs` proves the disc mass and inertia formulas and that every opening circle settles one radius above the floor with zero vertical velocity after 600 ticks, beside the existing determinism, outline, grab and event assertions.

**Carry-overs:** none.

**Verification evidence:** implementation `76186fe..d4612be` on branch `plan-b`; `node check.mjs` prints `ok`; `node --check` passes for every `js/` file; `python3 -m py_compile serve.py` passes; `git diff --check` passes; browser load gate at 1280x800 and 390x844 shows counters advancing, three bodies, 60 particles, zero console errors and the circles at rest on the floor. Test budget: no test functions added or deleted; the one headless script was extended.
