// Seed preset builds for the world.
import { createOpeningState } from "./world.js";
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
