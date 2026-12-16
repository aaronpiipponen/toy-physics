# Scenarios, saving and replay

This page describes the presets, the saved scenario shape, saving, loading, export, import, replay and the scenario stats readout.

## Presets

The **Preset** control selects one of six seeded presets: Opening, Cloth Drape, Rope Drop, Ball Rain, Stack Corner and Stress.

Opening is the selected preset at page load.

Selecting a preset builds that preset at once. Selecting the already selected preset builds that preset again at tick zero. **Reset** rebuilds the selected preset at tick zero and reproduces the tick zero positions of the selected preset exactly.

## Saving and loading

Enter a name in the **Slot name** control and select **Save** to store the active scenario in the named slot.

Select a name in the **Saved slot** control and select **Load** to restore the scenario held in that slot.

A saved scenario carries the format version, the seed, the tick, the world settings, the paused or playing state, the preset name the scenario was saved from, the particles, the constraints and the bodies.

Each particle carries an id, a kind, a position, a previous position and a pinned state. Each constraint carries two particle ids and a rest length. Each body carries an id, a kind, a position, a velocity, an angle, an angular velocity, a density, a material, a mass, an inertia, a sleeping state and a rest timer. A circle body also carries a radius. A polygon body also carries its local points.

The world settings carry the gravity value, the damping value, the constraint iteration count, per-kind overrides, the wind value and the stretch limit. Loading restores every field of the saved settings object.

The saved shape carries the shared id counter. Recorded events are not part of the saved shape.

Loading a scenario with a preset name that matches a preset selects that preset in the **Preset** control. A saved scenario without a preset name, or with a preset name outside the preset list, leaves the selected preset in place. **Reset** after a load rebuilds the preset the **Preset** control shows.

The paused or playing state round trips through a save and a load. A scenario saved in the paused state loads paused. A scenario saved in the playing state loads playing.

A load or import with a format version other than the written format version fails, and the scenario message reports the failure.

## Export and import

**Export** writes the active scenario to a file named `scenario.json`.

The **Import** control reads a JSON scenario file.

Import reports a loud error on data with a bad shape or with a format version other than the written format version.

Import restores the paused or playing state held in the file, and import selects the preset named in the file when the name matches a preset in the list.

## Replay

**Replay** rebuilds the run from the seed, the preset name and the build size of the run, and applies the recorded events by particle identity.

An event applies before the step of its tick, in recorded order.

Replay steps the rebuilt world to the current tick and reproduces the positions of the recorded run at that tick.

A run that began at a load or import holds no preset base. Replay then reports that a Reset or a preset choice comes first, and the active scene holds the loaded positions, tick and paused state.

A window resize to a different size clears the preset base in the same way. A resize at the same size clears nothing.

**Reset** or a preset choice after a load, an import or a size changing resize builds a preset base, and Replay then succeeds.

## Scenario stats

The scenario stats readout shows the body count, the particle count and the elapsed tick count of the active scenario.

Each value updates on every counter update and matches the corresponding HUD counter value.
