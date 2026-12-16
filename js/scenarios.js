// Seeded preset scenes for the playground.
import { createOpeningState } from "./world.js";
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

/** Build 2000 seeded circles across the world. */
function buildStress(world) {
  clearWorld(world);
  for (let index = 0; index < 2000; index += 1) {
    const radius = seededRange(world, 4, 10);
    makeFallingCircle(
      world,
      {
        x: seededRange(world, radius, Math.max(radius + 1, world.width - radius)),
        y: seededRange(world, radius, Math.max(radius + 1, world.height * 0.6)),
      },
      radius,
    );
  }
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
