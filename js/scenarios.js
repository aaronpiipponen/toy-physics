// Seeded preset scenes, saved scenario slots and deterministic replay.
import { createWorld, createOpeningState, stepWorld, serializeWorld, deserializeWorld } from "./world.js";
import { applyEvent } from "./events.js";
import { makeClothPatch, unpinParticle } from "./cloth.js";
import { makeFallingCircle } from "./bodies.js";

const STRESS_BODY_COUNT = 2000;

function clearWorld(world) {
  world.particles.length = 0;
  world.constraints.length = 0;
  world.bodies.length = 0;
}

function randomBetween(rng, min, max) {
  return min + rng.next() * (max - min);
}

function buildClothDrape(world) {
  clearWorld(world);
  const columns = 10 + Math.floor(world.rng.next() * 4);
  const rows = 6 + Math.floor(world.rng.next() * 3);
  const origin = { x: randomBetween(world.rng, 80, 260), y: randomBetween(world.rng, 40, 90) };
  const patch = makeClothPatch(world, origin, columns, rows, 26);
  for (const particle of patch.slice(1, columns - 1)) unpinParticle(world, particle);
}

function buildRopeDrop(world) {
  clearWorld(world);
  const x = randomBetween(world.rng, 160, Math.max(160, world.width - 160));
  const rows = 12 + Math.floor(world.rng.next() * 5);
  makeClothPatch(world, { x, y: 40 }, 1, rows, 20);
}

function buildBallRain(world) {
  clearWorld(world);
  for (let index = 0; index < 24; index += 1) {
    const radius = randomBetween(world.rng, 10, 22);
    const position = {
      x: randomBetween(world.rng, radius, Math.max(radius, world.width - radius)),
      y: randomBetween(world.rng, radius, Math.max(radius, 140)),
    };
    makeFallingCircle(world, position, radius);
  }
}

function buildStackCorner(world) {
  clearWorld(world);
  const radius = 18;
  const columns = 5;
  const rows = 5;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const position = {
        x: radius + 24 + column * (radius * 2 + 2) + randomBetween(world.rng, -1, 1),
        y: world.height - radius - row * (radius * 2 + 2),
      };
      const body = makeFallingCircle(world, position, radius);
      // The preset is a resting stack, so its bodies start asleep.
      body.sleeping = true;
    }
  }
}

function buildStress(world) {
  clearWorld(world);
  for (let index = 0; index < STRESS_BODY_COUNT; index += 1) {
    const radius = randomBetween(world.rng, 3, 8);
    const position = {
      x: randomBetween(world.rng, radius, Math.max(radius, world.width - radius)),
      y: randomBetween(world.rng, radius, Math.max(radius, world.height - radius)),
    };
    makeFallingCircle(world, position, radius);
  }
}

/**
 * The built-in scenarios as `{ name, build }` entries. Each `build(world)` clears the world's
 * particles, constraints and bodies and fills the scene from the world's seeded generator. The
 * opening entry is first and delegates to the world's opening state.
 */
export const PRESETS = [
  {
    name: "Opening",
    build(world) {
      clearWorld(world);
      createOpeningState(world);
    },
  },
  { name: "Cloth drape", build: buildClothDrape },
  { name: "Rope drop", build: buildRopeDrop },
  { name: "Ball rain", build: buildBallRain },
  { name: "Stack corner", build: buildStackCorner },
  { name: "Stress", build: buildStress },
];

/** Return the preset with the given name. Throws when no preset has that name. */
export function findPreset(name) {
  const preset = PRESETS.find((candidate) => candidate.name === name);
  if (preset === undefined) throw new Error(`unknown preset: ${name}`);
  return preset;
}

/**
 * Return the in-memory replay record `{ seed, preset, events }` for a run built from the named
 * preset. The events are a clone of `world.recordedEvents`.
 */
export function createReplayRecord(world, preset) {
  return { seed: world.seed, preset, events: structuredClone(world.recordedEvents) };
}

/**
 * Rebuild a world from the record's seed and preset, apply each recorded event through
 * `applyEvent` before the step of its tick up to `targetTick`, and return the world at
 * `targetTick` carrying the record's events as its `recordedEvents`. Events must be in recorded
 * order. Throws when the record names an unknown preset, when an event is stamped after
 * `targetTick`, or when `applyEvent` rejects an event.
 */
export function replayWorld(record, width, height, targetTick) {
  const preset = findPreset(record.preset);
  const world = createWorld(record.seed, width, height);
  preset.build(world);
  const events = structuredClone(record.events);
  let next = 0;
  while (world.tick < targetTick) {
    while (next < events.length && events[next].tick <= world.tick) {
      applyEvent(world, events[next]);
      next += 1;
    }
    stepWorld(world);
  }
  while (next < events.length) {
    const event = events[next];
    if (event.tick > targetTick) {
      throw new Error(`event tick ${event.tick} is after replay tick ${targetTick}`);
    }
    applyEvent(world, event);
    next += 1;
  }
  world.recordedEvents = events;
  return world;
}

const SLOT_STORAGE_KEY = "physics-playground.slots";

/** Return a saved scenario envelope carrying the world fields, paused boolean and preset name. */
export function serializeScenario(world, paused, preset) {
  return { ...serializeWorld(world), paused, preset };
}

/** Return the world, paused state and preset name of a saved scenario envelope. Throws on an invalid world, paused value or preset name. */
export function deserializeScenario(data) {
  const world = deserializeWorld(data);
  if (typeof data.paused !== "boolean") {
    throw new Error("bad scenario shape: paused must be a boolean");
  }
  if (typeof data.preset !== "string") {
    throw new Error("bad scenario shape: preset must be a string");
  }
  findPreset(data.preset);
  return { world, paused: data.paused, preset: data.preset };
}

function readSlots(storage) {
  const stored = storage.getItem(SLOT_STORAGE_KEY);
  if (stored === null) return {};
  const slots = JSON.parse(stored);
  if (slots === null || typeof slots !== "object" || Array.isArray(slots)) {
    throw new Error("saved slots are corrupt");
  }
  return slots;
}

/** Return the saved slot names sorted. */
export function listSlotNames(storage) {
  return Object.keys(readSlots(storage)).sort();
}

/** Store a scenario in a storage slot under the trimmed name and return that name. Throws when the name is blank. */
export function saveSlot(storage, name, scenario) {
  const trimmed = name.trim();
  if (trimmed === "") throw new Error("slot name is required");
  const slots = readSlots(storage);
  Object.defineProperty(slots, trimmed, { value: scenario, enumerable: true, writable: true, configurable: true });
  storage.setItem(SLOT_STORAGE_KEY, JSON.stringify(slots));
  return trimmed;
}

/** Return the scenario stored under the slot name unchanged. Throws when no slot has that name. */
export function loadSlot(storage, name) {
  const slots = readSlots(storage);
  if (!Object.hasOwn(slots, name)) {
    throw new Error(`no saved slot named ${name}`);
  }
  return slots[name];
}
