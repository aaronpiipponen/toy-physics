# Requirements

A static soft-body, cloth and rigid-body playground runs from plain files and simulates a seeded world on a canvas.

The playground includes no fluid or gas simulation, no cloth self-collision, no 3D, no backend or network play, no build step, and no external assets or libraries.

## Particle core, cloth, soft bodies and ropes

1. The simulation advances verlet particles in fixed ticks with substeps inside each tick.
2. Distance constraints hold pairs of particles at a rest length, and a world setting sets the iteration count for each constraint pass.
3. A gravity value in world settings applies to particles, and a per-kind gravity setting overrides the world value for one kind.
4. A damping value in world settings applies to particles, and a per-kind damping setting overrides the world value for one kind.
5. A cloth grid places particles at a spacing with structural constraints between neighbors, and pinned rows hold their particles in place.
6. A soft-body loop holds particles in a closed loop with internal constraints between its particles.
7. A rope holds particles in a chain, and a rope carries pinned or free ends.
8. A constraint breaks when its stretch passes a stated stretch limit.
9. A runtime action pins a particle at its current position and a runtime action unpins a particle.
10. A wind force applies to particles in the direction and strength set in world settings.
11. Particles collide with the floor and with the side walls of the world.
12. Seeded placement puts particles and bodies at positions from the world seed.
13. A saved scenario carries the state of every constraint, including its endpoints and rest length.
14. A headless check drapes a cloth patch and verifies the patch settles with constraint lengths at their rest lengths within a stated tolerance.

## Rigid bodies and collision

15. Rigid bodies include circles and convex polygons, and each body carries an angle and an angular velocity.
16. Mass and inertia come from a body shape and its density.
17. Rigid bodies integrate in fixed ticks under gravity and damping from world settings.
18. A spatial hash broadphase rebuilds on each step and reports candidate pairs for narrowphase testing.
19. A separating axis test narrowphase reports contacts for polygon pairs and circle pairs.
20. An impulse solver resolves each contact with the impulses the contact requires.
21. Friction and restitution values come from the material pair of each contact. The floor contact reads the `default` material for every body. Walls reflect horizontal velocity fully. Material pair values therefore govern contacts between bodies.
22. Rigid bodies collide with the floor and with the side walls of the world.
23. An impulse applied away from a body center changes the body angle and angular velocity.
24. A stack of rigid bodies settles and holds its resting positions under gravity.
25. Sleeping bodies stop integrating and wake on contact with a body whose speed is above 20 units per second.
26. Contacts resolve in a deterministic order derived from body identity.
27. A step with thousands of bodies completes at an interactive frame rate on a desktop browser.
28. Collision shapes supply the data the debug draw renders for each body.

## Interaction and presentation

29. The canvas renders every particle, constraint, rigid body and falling body on each frame.
30. A pointer drag holds the grabbed target with a grab constraint for the duration of the drag.
31. Touch pointers add bodies, drag targets and operate the controls at phone size.
32. Tools add a body, add a cloth patch and erase the body or particle under the pointer.
33. Camera controls pan the view and zoom the view by a stated factor.
34. Keyboard controls pause the simulation, advance a single tick and reset the world.
35. Toggles show and hide trails, collision shapes and the stats readout.
36. Trails draw the recent positions of bodies and particles.
37. The HUD shows tick, body count, particle count and frame rate counters.
38. A labelled control panel groups the tools, toggles and counters with a label on each control.
39. Each kind and material renders in a distinct color.
40. A canvas resize keeps the world scale and keeps every body inside the resized world.
41. The canvas backing store uses the device pixel ratio and draws in CSS pixels.
42. Pointer input enters a replay as a recorded event and in no other form.

## Scenarios, persistence and replay

43. At least five built-in presets build seeded scenes, and each preset uses only the world seed.
44. Reset rebuilds the opening preset and reproduces its tick zero positions exactly.
45. Named save slots in localStorage store scenarios under names the user chooses.
46. Loading a named slot rebuilds the scenario held in that slot.
47. Export writes the active scenario to a JSON download.
48. Import reads a JSON scenario file and reports a loud error on data with a bad shape or version.
49. A saved scenario carries the seed, bodies, particles, constraints, settings and a format version.
50. Replay rebuilds a world from its seed and applies the recorded events at their ticks.
51. Replay reproduces identical positions at a given tick on every run from the same seed and events.
52. The stats readout shows per-scenario body and particle counts and elapsed ticks.
53. A preset runs on page load and animates from its built state.
54. The paused or playing state survives a save and load round trip.
55. A headless check builds each preset twice and verifies identical serialized positions.
56. A headless check replays a recorded event sequence and verifies identical positions at the checked tick.

## Performance, accessibility, documentation and release polish

57. A thousands-body stress preset runs at an interactive frame rate in a desktop browser.
58. Step cost grows near-linearly with body count through the spatial hash and sleeping bodies.
59. Simulation speed follows elapsed time in fixed ticks and ignores the display frame rate.
60. A frame-rate counter shows the current rate, and catch-up ticks per frame stay capped at a stated maximum.
61. Keyboard equivalents operate every pointer tool.
62. Every control carries an accessible name and shows a visible focus indicator.
63. A `prefers-reduced-motion` setting starts the simulation in the paused state.
64. The layout holds at phone width with no overlapping controls and no horizontal scroll.
65. Counter text stays at a readable size at desktop width and at phone width.
66. `README.md` presents the product and states how to run the playground and its checks.
67. Documentation pages describe the simulation, the interaction controls and the scenarios.
68. `docs/requirements.md` matches the behavior of the finished playground.
69. The page loads with zero console errors in a desktop browser and in a phone-size browser viewport.
70. A final browser check at desktop width and at phone width verifies load, animation and control operation.
