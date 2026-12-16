// Seeded preset scenes and scenario persistence for the playground.
import { createOpeningState, createWorld, stepWorld, serializeWorld, deserializeWorld } from "./world.js";
import { applyEvent } from "./events.js";
import { makeClothPatch } from "./cloth.js";
import { makeFallingCircle } from "./bodies.js";

/** Clear particles, constraints and bodies from a world. */
function clearWorld(world) {
  world.particles.length = 0;
  world.constraints.length = 0;
  world.bodies.length = 0;
}

/** Return a seeded value in the range from low to high, inclusive of low and exclusive of high. */
function seededRange(world, low, high) {
  return low + world.rng.next() * (high - low);
}

/** Build the opening cloth patch and falling circles. */
function buildOpening(world) {
  clearWorld(world);
  createOpeningState(world);
}

/** Build a cloth patch drape with falling circles below it. */
function buildClothDrape(world) {
  clearWorld(world);
  const originX = Math.max(20, world.width * 0.3);
  makeClothPatch(world, { x: originX, y: 40 }, 14, 8, 26);
  for (let index = 0; index < 6; index += 1) {
    makeFallingCircle(
      world,
      { x: seededRange(world, 40, Math.max(41, world.width - 40)), y: seededRange(world, 20, 120) },
      seededRange(world, 10, 22),
    );
  }
}

/** Build a narrow hanging rope with circles falling beside it. */
function buildRopeDrop(world) {
  clearWorld(world);
  makeClothPatch(world, { x: Math.max(20, world.width * 0.45), y: 30 }, 2, 16, 22);
  for (let index = 0; index < 5; index += 1) {
    makeFallingCircle(
      world,
      { x: seededRange(world, 40, Math.max(41, world.width - 40)), y: seededRange(world, 30, 160) },
      seededRange(world, 10, 20),
    );
  }
}

/** Build seeded circles across the upper part of the world. */
function buildBallRain(world) {
  clearWorld(world);
  for (let index = 0; index < 60; index += 1) {
    const radius = seededRange(world, 8, 20);
    makeFallingCircle(
      world,
      {
        x: seededRange(world, radius, Math.max(radius + 1, world.width - radius)),
        y: seededRange(world, radius, Math.max(radius + 1, world.height * 0.45)),
      },
      radius,
    );
  }
}

/** Build a grid of circles stacked in the lower left corner. */
function buildStackCorner(world) {
  clearWorld(world);
  const radius = 16;
  for (let row = 0; row < 5; row += 1) {
    for (let column = 0; column < 6; column += 1) {
      makeFallingCircle(
        world,
        { x: radius + column * radius * 2 + 2, y: world.height - radius - row * radius * 2 },
        radius,
      );
    }
  }
}

/** Build 2000 seeded circles in rows from the floor upward. */
function buildStress(world) {
  clearWorld(world);
  let placed = 0;
  let prevR = 0;
  let prevY = world.height;
  let row = 0;
  while (placed < 2000) {
    const r = seededRange(world, 8, 12);
    const y = row === 0 ? world.height - r : prevY - (r + prevR) * 0.95;
    for (let x = r; x <= world.width - r && placed < 2000; x += r * 2) {
      makeFallingCircle(world, { x, y }, r);
      placed += 1;
    }
    prevY = y;
    prevR = r;
    row += 1;
  }
}

/** Serialize a world with its paused state into a scenario record. */
export function serializeScenario(world, paused) {
  return { paused: Boolean(paused), world: serializeWorld(world) };
}

/** Return the storage key for a named scenario slot. */
export function scenarioKey(name) {
  return `toy-physics-scenario:${name}`;
}

/** Save a scenario under a trimmed name in storage. */
export function saveScenario(storage, name, world, paused) {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("scenario name is empty");
  storage.setItem(scenarioKey(trimmed), JSON.stringify(serializeScenario(world, paused)));
}

/** Load a named scenario from storage and return its world and paused state. */
export function loadScenario(storage, name) {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("scenario name is empty");
  const text = storage.getItem(scenarioKey(trimmed));
  if (text === null) throw new Error(`no saved scenario named "${trimmed}"`);
  let record;
  try {
    record = JSON.parse(text);
  } catch {
    throw new Error(`saved scenario "${trimmed}" is not valid JSON`);
  }
  if (record === null || typeof record !== "object" || Array.isArray(record) || typeof record.paused !== "boolean") {
    throw new Error(`saved scenario "${trimmed}" has a bad shape`);
  }
  return { world: deserializeWorld(record.world), paused: record.paused };
}

/** Parse imported scenario text and return its world and paused state. */
export function parseScenario(text) {
  let record;
  try {
    record = JSON.parse(text);
  } catch {
    throw new Error("imported scenario is not valid JSON");
  }
  if (record === null || typeof record !== "object" || Array.isArray(record) || typeof record.paused !== "boolean") {
    throw new Error("imported scenario has a bad shape");
  }
  return { world: deserializeWorld(record.world), paused: record.paused };
}

/** Return the JSON text of a scenario record for export. */
export function exportText(world, paused) {
  return JSON.stringify(serializeScenario(world, paused), null, 2);
}

/** Rebuild a run from a replay record and return the world at the record tick. */
export function replayScenario(record, width, height) {
  const badShape = () => { throw new Error("replay record has a bad shape"); };
  if (record === null || typeof record !== "object" || Array.isArray(record)) badShape();
  if (typeof record.seed !== "number") badShape();
  if (!Array.isArray(record.events)) badShape();
  if (!Number.isInteger(record.tick) || record.tick < 0) badShape();
  for (const event of record.events) {
    if (event === null || typeof event !== "object" || !Number.isInteger(event.tick) || event.tick < 0 || event.tick > record.tick) badShape();
  }
  const preset = PRESETS.find((candidate) => candidate.name === record.preset);
  if (!preset) throw new Error(`unknown preset "${record.preset}"`);
  const world = createWorld(record.seed, width, height);
  preset.build(world);
  for (let tick = 0; tick < record.tick; tick += 1) {
    for (const event of record.events) {
      if (event.tick === tick) applyEvent(world, event);
    }
    stepWorld(world);
  }
  for (const event of record.events) {
    if (event.tick === record.tick) applyEvent(world, event);
  }
  return world;
}

/** The built-in preset scenes, in panel order. */
export const PRESETS = [
  { name: "Opening", build: buildOpening },
  { name: "Cloth Drape", build: buildClothDrape },
  { name: "Rope Drop", build: buildRopeDrop },
  { name: "Ball Rain", build: buildBallRain },
  { name: "Stack Corner", build: buildStackCorner },
  { name: "Stress", build: buildStress },
];
