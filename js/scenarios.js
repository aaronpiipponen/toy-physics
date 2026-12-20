// Built-in seeded scene presets for the world.
import { createRng } from "./rng.js";
import { makeClothPatch } from "./cloth.js";
import { makeFallingCircle } from "./bodies.js";
import { createOpeningState } from "./world.js";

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
