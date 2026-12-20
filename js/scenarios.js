// Built-in seeded scene presets, saved-scenario storage and scenario JSON conversion.
import { createRng } from "./rng.js";
import { makeClothPatch } from "./cloth.js";
import { makeFallingCircle } from "./bodies.js";
import { createOpeningState, serializeWorld, deserializeWorld } from "./world.js";

/** Return a seeded number in [min, max). */
function seededRange(rng, min, max) {
  return min + rng.next() * (max - min);
}

/** Clear a world's scene and reset its id counter and seeded generator. */
function prepareWorld(world) {
  world.particles.length = 0;
  world.constraints.length = 0;
  world.bodies.length = 0;
  world.nextId = 0;
  world.rng = createRng(world.seed);
}

/** Return a preset whose build clears the world, reseeds it and fills one named scene. */
function definePreset(name, fill) {
  return {
    name,
    build(world) {
      prepareWorld(world);
      fill(world);
    },
  };
}

/** Return the list of named scene presets, with the opening preset first. Each preset builds one scene from the world seed through the shared body and cloth makers. */
export const PRESETS = [
  definePreset("Opening", createOpeningState),
  definePreset("Cloth drape", (world) => {
    const spacing = 22;
    const columns = 12;
    const rows = 8;
    const spanX = Math.max(0, world.width - columns * spacing - 40);
    const origin = {
      x: 20 + world.rng.next() * spanX,
      y: 20 + world.rng.next() * Math.max(0, world.height * 0.15),
    };
    makeClothPatch(world, origin, columns, rows, spacing);
  }),
  definePreset("Rope drop", (world) => {
    const origin = {
      x: seededRange(world.rng, 20, Math.max(20, world.width - 20)),
      y: 20 + world.rng.next() * Math.max(0, world.height * 0.15),
    };
    makeClothPatch(world, origin, 1, 10, 16);
  }),
  definePreset("Ball rain", (world) => {
    for (let index = 0; index < 24; index += 1) {
      const radius = seededRange(world.rng, 8, 16);
      const spanX = Math.max(0, world.width - 2 * radius);
      const position = {
        x: radius + world.rng.next() * spanX,
        y: radius + world.rng.next() * Math.max(0, world.height * 0.25 - radius),
      };
      makeFallingCircle(world, position, radius);
    }
  }),
  definePreset("Stack corner", (world) => {
    const radius = 18;
    const onLeft = world.rng.next() < 0.5;
    const x = onLeft ? radius + 2 : world.width - radius - 2;
    for (let index = 0; index < 5; index += 1) {
      const y = world.height - radius - index * 2 * radius;
      makeFallingCircle(world, { x, y: Math.max(radius, y) }, radius);
    }
  }),
  definePreset("Stress", (world) => {
    for (let index = 0; index < 2000; index += 1) {
      const radius = seededRange(world.rng, 3, 7);
      const position = {
        x: radius + world.rng.next() * Math.max(0, world.width - 2 * radius),
        y: radius + world.rng.next() * Math.max(0, world.height - 2 * radius),
      };
      makeFallingCircle(world, position, radius);
    }
  }),
];

/** Save format version written by `scenarioToJson` and accepted by `scenarioFromJson`. */
const SAVE_FORMAT_VERSION = 1;

/** Prefix of the localStorage key for each named saved scenario. */
const SLOT_KEY_PREFIX = "physics-playground:save:";

/** Return whether value is a non-null non-array object. */
function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function assertPlainObject(value, label) {
  if (!isPlainObject(value)) throw new Error(`${label} must be an object`);
}

function assertFiniteNumber(value, label) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number`);
  }
}

function assertBoolean(value, label) {
  if (typeof value !== "boolean") throw new Error(`${label} must be a boolean`);
}

function assertString(value, label) {
  if (typeof value !== "string") throw new Error(`${label} must be a string`);
}

function assertPoint(value, label) {
  assertPlainObject(value, label);
  assertFiniteNumber(value.x, `${label}.x`);
  assertFiniteNumber(value.y, `${label}.y`);
}

/** Throw an Error naming the failed field or section unless data has the version-1 scenario shape. */
function assertScenarioShape(data) {
  assertPlainObject(data, "scenario");
  if (data.version !== SAVE_FORMAT_VERSION) {
    throw new Error(`unsupported scenario version: ${data.version}`);
  }
  assertBoolean(data.paused, "paused");
  assertPlainObject(data.world, "world");
  const world = data.world;
  for (const field of ["seed", "tick", "width", "height", "nextId"]) {
    assertFiniteNumber(world[field], `world.${field}`);
  }
  assertPlainObject(world.settings, "world.settings");
  for (const field of ["gravityY", "damping", "constraintIterations"]) {
    assertFiniteNumber(world.settings[field], `world.settings.${field}`);
  }
  for (const field of ["particles", "constraints", "bodies"]) {
    if (!Array.isArray(world[field])) throw new Error(`world.${field} must be an array`);
  }
  world.particles.forEach((particle, index) => {
    const label = `world.particles[${index}]`;
    assertPlainObject(particle, label);
    assertFiniteNumber(particle.id, `${label}.id`);
    assertPoint(particle.position, `${label}.position`);
    assertPoint(particle.previous, `${label}.previous`);
    assertBoolean(particle.pinned, `${label}.pinned`);
  });
  world.constraints.forEach((constraint, index) => {
    const label = `world.constraints[${index}]`;
    assertPlainObject(constraint, label);
    assertFiniteNumber(constraint.a, `${label}.a`);
    assertFiniteNumber(constraint.b, `${label}.b`);
    assertFiniteNumber(constraint.rest, `${label}.rest`);
  });
  world.bodies.forEach((body, index) => {
    const label = `world.bodies[${index}]`;
    assertPlainObject(body, label);
    assertFiniteNumber(body.id, `${label}.id`);
    assertString(body.kind, `${label}.kind`);
    assertPoint(body.position, `${label}.position`);
    assertPoint(body.velocity, `${label}.velocity`);
    assertFiniteNumber(body.radius, `${label}.radius`);
    assertFiniteNumber(body.density, `${label}.density`);
    assertString(body.material, `${label}.material`);
    assertBoolean(body.sleeping, `${label}.sleeping`);
  });
}

/** Return the version-1 scenario record holding the world's serialized state and the paused flag. */
function scenarioData(world, paused) {
  return { version: SAVE_FORMAT_VERSION, paused, world: serializeWorld(world) };
}

/** Return the JSON text of a world and its paused flag in the version-1 scenario format. */
export function scenarioToJson(world, paused) {
  return JSON.stringify(scenarioData(world, paused));
}

/** Parse and validate scenario JSON text and return `{ world, paused }`. Throws on invalid JSON, a bad shape or an unsupported version. */
export function scenarioFromJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(`invalid scenario JSON: ${error.message}`);
  }
  assertScenarioShape(data);
  return { world: deserializeWorld(data.world), paused: data.paused };
}

/** Store a world and its paused flag as JSON under the named localStorage slot key. */
export function saveSlot(storage, name, world, paused) {
  storage.setItem(SLOT_KEY_PREFIX + name, scenarioToJson(world, paused));
}

/** Read and parse the named localStorage slot and return `{ world, paused }`. Throws when the slot does not exist. */
export function loadSlot(storage, name) {
  const text = storage.getItem(SLOT_KEY_PREFIX + name);
  if (text === null) throw new Error(`no saved scenario named ${name}`);
  return scenarioFromJson(text);
}

/** Return the sorted names of every saved scenario slot in storage. */
export function listSlotNames(storage) {
  const names = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key !== null && key.startsWith(SLOT_KEY_PREFIX)) {
      names.push(key.slice(SLOT_KEY_PREFIX.length));
    }
  }
  return names.sort();
}
