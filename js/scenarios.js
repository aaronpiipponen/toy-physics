// Built-in seeded presets, named scenario storage and transfer, and deterministic replay.
import { createOpeningState, serializeWorld, deserializeWorld, createWorld, stepWorld } from "./world.js";
import { applyEvent } from "./events.js";
import { makeClothPatch } from "./cloth.js";
import { makeFallingCircle } from "./bodies.js";

/** Return the built-in presets, each with its display name and a build that clears the world and fills one seeded scene at tick zero. */
export const PRESETS = [
  {
    name: "opening",
    build(world) {
      world.particles.length = 0;
      world.constraints.length = 0;
      world.bodies.length = 0;
      world.nextId = 0;
      createOpeningState(world);
      return world;
    },
  },
  {
    name: "cloth drape",
    build(world) {
      world.particles.length = 0;
      world.constraints.length = 0;
      world.bodies.length = 0;
      world.nextId = 0;
      makeClothPatch(world, { x: Math.max(0, (world.width - 264) / 2), y: world.height * 0.1 }, 12, 8, 24);
      return world;
    },
  },
  {
    name: "rope drop",
    build(world) {
      world.particles.length = 0;
      world.constraints.length = 0;
      world.bodies.length = 0;
      world.nextId = 0;
      makeClothPatch(world, { x: world.width / 2, y: world.height * 0.1 }, 1, 14, 22);
      return world;
    },
  },
  {
    name: "ball rain",
    build(world) {
      world.particles.length = 0;
      world.constraints.length = 0;
      world.bodies.length = 0;
      world.nextId = 0;
      for (let i = 0; i < 24; i += 1) {
        const radius = 10 + world.rng.next() * 10;
        const x = radius + world.rng.next() * Math.max(0, world.width - 2 * radius);
        const y = radius + world.rng.next() * Math.max(0, world.height * 0.4 - radius);
        makeFallingCircle(world, { x, y }, radius);
      }
      return world;
    },
  },
  {
    name: "stack corner",
    build(world) {
      world.particles.length = 0;
      world.constraints.length = 0;
      world.bodies.length = 0;
      world.nextId = 0;
      for (let row = 0; row < 4; row += 1) {
        for (let column = 0; column < 3; column += 1) {
          const x = 20 + column * 40;
          const y = world.height - 20 - row * 40;
          makeFallingCircle(world, { x, y }, 18);
        }
      }
      return world;
    },
  },
  {
    name: "Stress",
    build(world) {
      world.particles.length = 0;
      world.constraints.length = 0;
      world.bodies.length = 0;
      world.nextId = 0;
      for (let i = 0; i < 2000; i += 1) {
        const radius = 4 + world.rng.next() * 4;
        const x = radius + world.rng.next() * Math.max(0, world.width - 2 * radius);
        const y = radius + world.rng.next() * Math.max(0, world.height - 2 * radius);
        makeFallingCircle(world, { x, y }, radius);
      }
      return world;
    },
  },
];

/** Return the scenario document for a world and paused state, combining the world snapshot with `paused`. */
export function serializeScenario(world, paused) {
  return { ...serializeWorld(world), paused };
}

/** Build a world and paused state from a scenario document at the given canvas width and height. Throws on an invalid world snapshot or a paused value that is not a boolean. */
export function deserializeScenario(data, width, height) {
  const world = deserializeWorld(data, width, height);
  if (typeof data.paused !== "boolean") {
    throw new Error("invalid scenario: paused must be true or false");
  }
  return { world, paused: data.paused };
}

const SLOT_PREFIX = "toy-physics.scenario:";

function normalizeSlotName(name) {
  const slot = name.trim();
  if (slot === "") throw new Error("enter a slot name");
  return slot;
}

/** Save a world and its paused state as a named scenario in localStorage under the trimmed slot name. A trimmed empty name throws and storage errors propagate. */
export function saveSlot(name, world, paused) {
  const slot = normalizeSlotName(name);
  localStorage.setItem(SLOT_PREFIX + slot, JSON.stringify(serializeScenario(world, paused)));
}

/** Load a named scenario from localStorage at the given canvas width and height and return its world and paused state. A trimmed empty name or a missing slot throws, and storage, parse or shape errors propagate. */
export function loadSlot(name, width, height) {
  const slot = normalizeSlotName(name);
  const stored = localStorage.getItem(SLOT_PREFIX + slot);
  if (stored === null) throw new Error(`no saved slot named ${slot}`);
  return deserializeScenario(JSON.parse(stored), width, height);
}

/**
 * Rebuild a world at the given target tick from a replay record `{ seed, preset, events }`. The
 * preset name selects an entry of `PRESETS` and throws `unknown preset: <name>` when none matches.
 * The world starts from `createWorld(record.seed, width, height)` and that preset build, then steps
 * to `targetTick`, applying each event whose tick equals the current tick through `applyEvent`
 * before the step that advances past it. Events stamped at `targetTick` are applied after reaching
 * it, and events stamped above `targetTick` stay unapplied. The returned world carries a copy of
 * `record.events` in `recordedEvents`, a null grab, a generator from `record.seed` and the given
 * width and height. The record and its events array are not changed.
 */
export function replayRecord(record, targetTick, width, height) {
  const preset = PRESETS.find((entry) => entry.name === record.preset);
  if (!preset) throw new Error(`unknown preset: ${record.preset}`);
  const events = record.events.slice();
  const world = preset.build(createWorld(record.seed, width, height));
  let index = 0;
  while (world.tick < targetTick) {
    while (index < events.length && events[index].tick === world.tick) {
      applyEvent(world, events[index]);
      index += 1;
    }
    stepWorld(world);
  }
  while (index < events.length && events[index].tick === targetTick) {
    applyEvent(world, events[index]);
    index += 1;
  }
  world.recordedEvents = events;
  return world;
}
