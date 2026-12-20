// Named seeded scene presets built from a world's generator, scenario record wrappers and deterministic replay.
import { createWorld, createOpeningState, stepWorld, serializeWorld, deserializeWorld } from "./world.js";
import { applyReplayEvents } from "./events.js";
import { makeClothPatch, unpinParticle } from "./cloth.js";
import { makeFallingCircle } from "./bodies.js";

function clearScene(world) {
  world.particles.length = 0;
  world.constraints.length = 0;
  world.bodies.length = 0;
}

function scaleConstraintRest(world, factor) {
  for (const constraint of world.constraints) {
    constraint.rest *= factor;
  }
}

function buildClothDrape(world) {
  clearScene(world);
  const columns = 12;
  const rows = 8;
  const spacing = 24;
  const spanX = Math.max(0, world.width - 40 - (columns - 1) * spacing);
  const origin = {
    x: 40 + world.rng.next() * spanX,
    y: 40 + world.rng.next() * Math.max(0, world.height * 0.25),
  };
  const grid = makeClothPatch(world, origin, columns, rows, spacing);
  for (let column = 1; column < columns - 1; column += 1) {
    unpinParticle(world, grid[column]);
  }
  scaleConstraintRest(world, 1.2);
}

function buildRopeDrop(world) {
  clearScene(world);
  const columns = 18;
  const spacing = 14;
  const origin = {
    x: 40 + world.rng.next() * Math.max(0, world.width - 80 - (columns - 1) * spacing),
    y: 30 + world.rng.next() * Math.max(0, world.height * 0.15),
  };
  const grid = makeClothPatch(world, origin, columns, 1, spacing);
  for (let column = 1; column < columns - 1; column += 1) {
    unpinParticle(world, grid[column]);
  }
  scaleConstraintRest(world, 1.3);
}

function buildBallRain(world) {
  clearScene(world);
  for (let index = 0; index < 24; index += 1) {
    const radius = 6 + world.rng.next() * 12;
    const x = radius + world.rng.next() * Math.max(0, world.width - 2 * radius);
    const y = radius + world.rng.next() * Math.max(0, world.height * 0.4);
    makeFallingCircle(world, { x, y }, radius);
  }
}

function buildStackCorner(world) {
  clearScene(world);
  let bottom = world.height;
  for (let index = 0; index < 8; index += 1) {
    const radius = 8 + world.rng.next() * 10;
    const centerY = bottom - radius;
    const x = radius + 6 + world.rng.next() * 4;
    const body = makeFallingCircle(world, { x, y: centerY }, radius);
    body.sleeping = true;
    bottom = centerY - radius;
  }
}

function buildStress(world) {
  clearScene(world);
  world.settings.gravityY = 0;
  const radius = 4;
  for (let index = 0; index < 2000; index += 1) {
    const x = radius + world.rng.next() * Math.max(0, world.width - 2 * radius);
    const y = radius + world.rng.next() * Math.max(0, world.height - 2 * radius);
    const body = makeFallingCircle(world, { x, y }, radius);
    const speed = 80 + world.rng.next() * 160;
    body.velocity.x = world.rng.next() < 0.5 ? -speed : speed;
  }
}

/**
 * The named scene presets in panel order. Each entry carries a unique `name` and a
 * `build(world)` that clears the world's particles, constraints and bodies and fills the scene;
 * the opening preset uses the fixed opening placements and the other presets place their content
 * from `world.rng`, so a build under the same world seed produces identical positions.
 */
export const PRESETS = [
  {
    name: "Opening",
    build(world) {
      clearScene(world);
      createOpeningState(world);
    },
  },
  { name: "Cloth drape", build: buildClothDrape },
  { name: "Rope drop", build: buildRopeDrop },
  { name: "Ball rain", build: buildBallRain },
  { name: "Stack corner", build: buildStackCorner },
  { name: "Stress", build: buildStress },
];

/**
 * Return the saved scenario record for a world, paused state and built-in preset name. The record
 * matches `serializeWorld(world)` plus a boolean `paused` flag and a `preset` string.
 */
export function serializeScenario(world, paused, preset) {
  return { ...serializeWorld(world), paused, preset };
}

/**
 * Rebuild a scenario from a saved record at the given viewport width and height, returning
 * `{ world, paused, preset }`. Throws an `Error` when the record is not an object, when `paused` is
 * not a boolean, when `preset` does not name a built-in preset, or when the world record fails
 * `deserializeWorld` validation. It validates before any caller replaces a live world.
 */
export function deserializeScenario(data, width, height) {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error("invalid scenario: record must be an object");
  }
  if (typeof data.paused !== "boolean") {
    throw new Error("invalid scenario: paused must be a boolean");
  }
  if (
    typeof data.preset !== "string" ||
    !PRESETS.some((candidate) => candidate.name === data.preset)
  ) {
    throw new Error("invalid scenario: preset must name a built-in preset");
  }
  return {
    world: deserializeWorld(data, width, height),
    paused: data.paused,
    preset: data.preset,
  };
}

/**
 * Replay a record `{ seed, preset, events }` at the given viewport width and height up to
 * `targetTick`, returning the world at that tick. The world builds from `createWorld` plus the
 * named preset's `build`, and each recorded event is applied at its own tick before the step that
 * advances the world from that tick. Events stamped `targetTick` or later stay unapplied. Throws an
 * `Error` when `record.preset` names no preset.
 */
export function replayScenario(record, width, height, targetTick) {
  const preset = PRESETS.find((candidate) => candidate.name === record.preset);
  if (preset === undefined) throw new Error(`unknown preset: ${record.preset}`);
  const world = createWorld(record.seed, width, height);
  preset.build(world);
  let cursor = 0;
  while (world.tick < targetTick) {
    cursor = applyReplayEvents(world, record.events, cursor);
    stepWorld(world);
  }
  return world;
}
