# Requirements

A static soft-body, cloth and rigid-body playground runs from plain files and simulates a seeded world on a canvas.

The simulation is two-dimensional and covers particles, distance constraints, cloth, soft bodies, ropes, circles and convex polygons. The page is a static set of HTML, CSS and JavaScript files that runs from the repository root, uses its own assets and modules, and keeps the simulation and all state in the browser.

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

15. Rigid bodies include circles and convex polygons, and each body carries an angle and an angular velocity. The starting page's falling circles are rigid bodies. There is one body step, and every body in the world integrates and collides as a rigid body.
16. Mass and inertia come from a body shape and its density.
17. Rigid bodies integrate in fixed ticks under gravity and damping from world settings.
18. A spatial hash broadphase rebuilds on each step and reports candidate pairs for narrowphase testing.
19. A separating axis test narrowphase reports contacts for polygon pairs, circle pairs and mixed circle-polygon pairs.
20. An impulse solver resolves each contact with the impulses the contact requires.
21. Friction and restitution values for body-to-body contacts come from the material pair of the two bodies, and floor contact uses friction 0.4 and restitution 0.2.
22. Rigid bodies collide with the floor and with the side walls of the world.
23. An impulse applied away from a body center changes the body angle and angular velocity.
24. A stack of rigid bodies settles and holds its resting positions under gravity.
25. Sleeping bodies stop integrating and wake on contact with an awake body whose linear speed exceeds 2 world units per second or whose absolute angular speed exceeds 0.05 radians per second.
26. Contacts resolve in a deterministic order derived from body identity.
27. A step with thousands of bodies completes at an interactive frame rate on a desktop browser.
28. Collision shapes supply the data the debug draw renders for each body.

## Interaction and presentation

29. The canvas renders every particle, constraint, rigid body and falling body on each frame.
30. A pointer drag holds the grabbed target toward the pointer for the duration of the drag. A grabbed rigid body stays a live body. Grabbing wakes it, it is pulled toward the pointer rather than placed on it, and it keeps colliding with other bodies while held.
31. Touch pointers add bodies, drag targets and operate the controls at phone size.
32. The Add body tool places one body at the center of the view when its button is selected, and a pointer press with the tool selected places a body under the pointer. The Add cloth tool adds a cloth patch and the Erase tool removes the body or particle under the pointer. Erasing an item wakes every sleeping body in the world.
33. Camera controls pan the view and zoom the view by a stated factor.
34. Keyboard controls pause the simulation, advance a single tick and reset the world.
35. Toggles show and hide trails, collision shapes and the stats readout. The selected tool and each toggle's on/off state are visibly indicated on the control itself.
36. Trails draw the recent positions of bodies and particles.
37. The HUD shows tick, body count, particle count and frame rate counters.
38. A labelled control panel groups the tools, toggles and counters with a label on each control. The panel is a distinct region from the canvas, grouped into labelled sections (tools, toggles, scenarios, camera) with visible separation between groups, and the canvas is the largest visible area at desktop and phone widths.
39. Each kind and material renders in a distinct color. The canvas background is distinct from bodies, particles and constraints, and every kind and material color is distinguishable from the background and from each other at a glance in the running scene.
40. A canvas resize keeps the world scale and keeps every body inside the resized world.
41. The canvas backing store uses the device pixel ratio and draws in CSS pixels.
42. Pointer input enters a replay as a recorded event and in no other form. The recorded pointer events are grab, move, release, add body, add cloth and erase.

## Scenarios, persistence and replay

43. At least five built-in presets build seeded scenes, and each preset uses only the world seed.
44. Reset rebuilds the preset shown in the Preset list and reproduces its tick zero positions exactly. The opening preset is selected at page load.
45. Named save slots in localStorage store scenarios under names the user chooses.
46. Loading a named slot rebuilds the scenario held in that slot and selects the preset the scenario names.
47. Export writes the active scenario to a JSON download.
48. Import reads a JSON scenario file and reports a loud error on data with a bad shape or version.
49. A saved scenario carries the seed, bodies, particles, constraints, settings, the paused or playing state, the preset name and a format version.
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
64. The layout holds at phone width with no overlapping controls and no horizontal scroll. Controls are at least 40 px tall with at least 8 px gaps between them. The panel covers no more than one quarter of the viewport width on desktop and one third on phone width. No label or counter clips or wraps at phone width.
65. Counter and label text is at least 12 px at desktop width and at phone width, and counters stay in one fixed readout region.
66. `README.md` presents the product and states how to run the playground and its checks.
67. Documentation pages describe the simulation, the interaction controls and the scenarios.
68. `docs/requirements.md` matches the behavior of the finished playground.
69. The page loads with zero console errors in a desktop browser and in a phone-size browser viewport.
70. A final browser check at desktop width and at phone width verifies load, animation and control operation.
71. The interface looks finished for the kind of tool it is: a coherent layout with consistent spacing and color, controls that visibly respond, and a scene that reads clearly at a glance. A bare-minimum assemblage of working controls on a blank page does not satisfy this item, however correct its features are.
