// Named preset builds and deterministic replay for the seeded opening scene.
import { createOpeningState, createWorld, stepWorld } from "./world.js";
import { makeClothPatch } from "./cloth.js";
import { makeFallingCircle } from "./bodies.js";
import { applyEvent } from "./events.js";

function clearWorld(world) {
  world.particles.length = 0;
  world.constraints.length = 0;
  world.bodies.length = 0;
}

export const PRESETS = [
  {
    name: "Opening",
    build(world) {
      clearWorld(world);
      createOpeningState(world);
    },
  },
  {
    name: "Cloth Drape",
    build(world) {
      clearWorld(world);
      makeClothPatch(world, { x: 160, y: 50 }, 14, 9, 30);
      makeFallingCircle(world, { x: 520, y: 80 }, 16);
      makeFallingCircle(world, { x: 620, y: 140 }, 20);
      makeFallingCircle(world, { x: 700, y: 60 }, 12);
    },
  },
  {
    name: "Rope Drop",
    build(world) {
      clearWorld(world);
      const leftRope = makeClothPatch(world, { x: 320, y: 40 }, 1, 14, 26);
      leftRope.forEach((particle, index) => {
        particle.position.x -= index * 10;
        particle.previous.x = particle.position.x;
        particle.previous.y = particle.position.y;
      });
      const rightRope = makeClothPatch(world, { x: 560, y: 40 }, 1, 10, 26);
      rightRope.forEach((particle, index) => {
        particle.position.x -= index * 10;
        particle.previous.x = particle.position.x;
        particle.previous.y = particle.position.y;
      });
      makeFallingCircle(world, { x: 440, y: 90 }, 18);
    },
  },
  {
    name: "Ball Rain",
    build(world) {
      clearWorld(world);
      for (let index = 0; index < 40; index += 1) {
        const x = world.rng.next() * world.width;
        const y = world.rng.next() * 240;
        const radius = 10 + world.rng.next() * 12;
        makeFallingCircle(world, { x, y }, radius);
      }
    },
  },
  {
    name: "Stack Corner",
    build(world) {
      clearWorld(world);
      for (let row = 0; row < 4; row += 1) {
        for (let column = 0; column < 4; column += 1) {
          makeFallingCircle(world, { x: world.width - 60 - column * 36, y: world.height - 18 - row * 36 }, 18);
        }
      }
    },
  },
  {
    name: "Stress",
    build(world) {
      clearWorld(world);
      for (let index = 0; index < 2000; index += 1) {
        const x = world.rng.next() * world.width;
        const y = world.rng.next() * world.height * 0.5;
        const radius = 6 + world.rng.next() * 8;
        makeFallingCircle(world, { x, y }, radius);
      }
    },
  },
];

/** Rebuild a run from a record and step to a tick, applying each event before the step of its tick. */
export function replayScenario(record, targetTick) {
  if (record === null || typeof record !== "object" || Array.isArray(record)) {
    throw new Error("replay record must be an object");
  }
  if (typeof record.seed !== "number" || !Number.isFinite(record.seed)) {
    throw new Error("replay record seed must be a finite number");
  }
  if (typeof record.width !== "number" || !Number.isFinite(record.width) || record.width <= 0) {
    throw new Error("replay record width must be a positive finite number");
  }
  if (typeof record.height !== "number" || !Number.isFinite(record.height) || record.height <= 0) {
    throw new Error("replay record height must be a positive finite number");
  }
  if (!Array.isArray(record.events)) {
    throw new Error("replay record events must be an array");
  }
  if (!Number.isInteger(targetTick) || targetTick < 0) {
    throw new Error("replay target tick must be a non-negative integer");
  }
  const preset = PRESETS.find((entry) => entry.name === record.preset);
  if (!preset) throw new Error(`Unknown preset: ${record.preset}`);
  const world = createWorld(record.seed, record.width, record.height);
  preset.build(world);
  world.recordedEvents.length = 0;
  for (const entry of record.events) {
    if (
      entry === null ||
      typeof entry !== "object" ||
      Array.isArray(entry) ||
      !Number.isInteger(entry.tick) ||
      entry.tick < 0
    ) {
      throw new Error("replay record event must be an object with a non-negative integer tick");
    }
    if (entry.tick > targetTick) {
      throw new Error("replay record event tick is past the target tick");
    }
  }
  for (let tick = 0; tick < targetTick; tick += 1) {
    for (const event of record.events) {
      if (event.tick === tick) {
        applyEvent(world, event);
        world.recordedEvents.push({ ...event });
      }
    }
    stepWorld(world);
  }
  for (const event of record.events) {
    if (event.tick === targetTick) {
      applyEvent(world, event);
      world.recordedEvents.push({ ...event });
    }
  }
  return world;
}
