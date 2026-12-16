// Seeded built-in scenario presets for the physics playground.
import { makeClothPatch, makeRope, makeSoftBodyLoop } from "./cloth.js";
import { MATERIALS, makeFallingCircle, makePolygon } from "./bodies.js";

/** Return the id of the preset selected when the page loads. */
export const DEFAULT_PRESET = "opening";

/** Return the logical scene width shared by every preset so a preset depends only on the world seed. */
export const PRESET_WIDTH = 960;

/** Return the logical scene height shared by every preset so a preset depends only on the world seed. */
export const PRESET_HEIGHT = 540;

const MATERIAL_NAMES = Object.keys(MATERIALS);

function buildOpening(world) {
  const rng = world.rng;
  makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
  makeClothPatch(world, { x: 520, y: 60 }, 8, 5, 24);
  makeSoftBodyLoop(world, { x: 790, y: 180 }, 36, 12);
  makeRope(world, { x: 430, y: 40 }, { x: 430, y: 220 }, 9);
  makeFallingCircle(world, { x: 200 + rng.next() * 60, y: 80 }, 18, 1, "wood");
  makeFallingCircle(world, { x: 320 + rng.next() * 60, y: 40 }, 14, 1, "rubber");
  makeFallingCircle(world, { x: 420 + rng.next() * 60, y: 120 }, 22, 1, "steel");
}

function buildClothDrape(world) {
  const rng = world.rng;
  const firstX = 170 + rng.next() * 40;
  const secondX = 560 + rng.next() * 40;
  makeClothPatch(world, { x: firstX, y: 30 }, 9, 7, 24);
  makeClothPatch(world, { x: secondX, y: 60 }, 6, 5, 22);
  makeFallingCircle(world, { x: 460 + rng.next() * 40, y: 40 }, 16, 1, "wood");
}

function buildRopeDrop(world) {
  const rng = world.rng;
  makeRope(world, { x: 220, y: 30 }, { x: 220 + (rng.next() - 0.5) * 80, y: 280 }, 14);
  makeRope(world, { x: 480, y: 30 }, { x: 480 + (rng.next() - 0.5) * 120, y: 320 }, 18);
  makeRope(world, { x: 740, y: 30 }, { x: 740 + (rng.next() - 0.5) * 80, y: 230 }, 11);
  const freeStart = 320 + rng.next() * 60;
  makeRope(world, { x: freeStart, y: 90 }, { x: freeStart + 180, y: 90 + rng.next() * 30 }, 10, false, false);
  makeFallingCircle(world, { x: 480 + rng.next() * 60, y: 80 }, 15, 1, "rubber");
}

function buildBallRain(world) {
  const rng = world.rng;
  for (let index = 0; index < 60; index += 1) {
    const x = 40 + rng.next() * (PRESET_WIDTH - 80);
    const y = 20 + rng.next() * 160;
    const radius = 8 + rng.next() * 10;
    const material = MATERIAL_NAMES[index % MATERIAL_NAMES.length];
    makeFallingCircle(world, { x, y }, radius, 1, material);
  }
}

function buildStackCorner(world) {
  const rng = world.rng;
  const radius = 24;
  const half = radius * Math.cos(Math.PI / 4);
  const onRight = rng.next() < 0.5;
  const baseCount = 4;
  let rowIndex = 0;
  for (let row = 0; row < baseCount; row += 1) {
    const count = baseCount - row;
    for (let column = 0; column < count; column += 1) {
      const offset = row * half + column * half * 2;
      const x = onRight ? PRESET_WIDTH - 24 - half - offset : 24 + half + offset;
      const y = PRESET_HEIGHT - half - row * half * 2;
      const material = MATERIAL_NAMES[(rowIndex + column) % MATERIAL_NAMES.length];
      makePolygon(world, { x, y }, radius, 4, 1, material);
      rowIndex += 1;
    }
  }
  makeFallingCircle(world, { x: 180 + rng.next() * 80, y: 60 }, 16, 1, "rubber");
}

function buildStress(world) {
  const rng = world.rng;
  const columns = 40;
  const rows = 50;
  const cellWidth = PRESET_WIDTH / columns;
  const cellHeight = PRESET_HEIGHT / rows;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = row * columns + column;
      const x = (column + 0.5) * cellWidth + (rng.next() - 0.5) * 6;
      const y = (row + 0.5) * cellHeight + (rng.next() - 0.5) * 2;
      const material = MATERIAL_NAMES[index % MATERIAL_NAMES.length];
      makeFallingCircle(world, { x, y }, 4, 1, material);
    }
  }
  world.settings.gravityY = 0;
}

/** Return the built-in presets in select order, each carrying `id`, `label` and its builder. */
export const PRESETS = [
  { id: "opening", label: "Opening scene", build: buildOpening },
  { id: "cloth-drape", label: "Cloth drape", build: buildClothDrape },
  { id: "rope-drop", label: "Rope drop", build: buildRopeDrop },
  { id: "ball-rain", label: "Ball rain", build: buildBallRain },
  { id: "stack-corner", label: "Stack corner", build: buildStackCorner },
  { id: "stress", label: "Stress", build: buildStress },
];

/** Return the preset with the given id. Throws on an unknown preset id. */
export function presetById(id) {
  const preset = PRESETS.find((candidate) => candidate.id === id);
  if (preset === undefined) throw new Error(`unknown preset: ${id}`);
  return preset;
}

/** Fill an empty world with the named built-in preset using only the world seed, and return the world. Throws on an unknown preset id. */
export function buildPreset(world, presetId) {
  presetById(presetId).build(world);
  return world;
}
