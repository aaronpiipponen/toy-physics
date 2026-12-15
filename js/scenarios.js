// Named preset builds for the seeded opening scene.
import { createOpeningState } from "./world.js";
import { makeClothPatch } from "./cloth.js";
import { makeFallingCircle } from "./bodies.js";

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
      makeClothPatch(world, { x: 320, y: 40 }, 1, 14, 26);
      makeClothPatch(world, { x: 560, y: 40 }, 1, 10, 26);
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
          makeFallingCircle(world, { x: world.width - 60 - column * 37, y: world.height - 18 - row * 37 }, 18);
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
