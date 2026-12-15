// Seeded built-in presets that populate a world, including the opening scene and the stress scene.
import { createRng } from "./rng.js";
import { makeClothPatch, makeSoftBody, makeRope } from "./cloth.js";
import { makeFallingCircle, makeBox, makePolygon } from "./bodies.js";

/** Names of the built-in presets in menu order. */
export const PRESET_NAMES = ["opening", "cloth-drape", "rope-drop", "ball-rain", "stack-corner", "stress"];

/** Display labels for the built-in presets, keyed by preset name. */
export const PRESET_LABELS = {
  opening: "Opening",
  "cloth-drape": "Cloth drape",
  "rope-drop": "Rope drop",
  "ball-rain": "Ball rain",
  "stack-corner": "Stack corner",
  stress: "Stress",
};

/** Number of circles in the Stress preset. */
export const STRESS_BODY_COUNT = 2000;

function clearWorld(world) {
  world.particles = []; world.constraints = []; world.bodies = [];
  world.nextId = 0; world.tick = 0; world.grab = null; world.recordedEvents = [];
  world.rng = createRng(world.seed);
}

/** Populate the world with the opening scene: two hanging cloth patches clear of each other, one soft body, one rope, falling circles and a small stack. Positions derive from the world size so the scene fits narrow worlds. */
export function createOpeningScene(world) {
  const w = world.width; const h = world.height;
  const x1 = Math.max(30, w * 0.08);
  const x2 = Math.min(w * 0.42, x1 + 330);
  makeClothPatch(world, { x: x1, y: Math.min(50, h * 0.1) }, 10, 6, Math.min(28, Math.max(14, w / 36)));
  makeClothPatch(world, { x: x2, y: Math.min(40, h * 0.08) }, 8, 5, Math.min(24, Math.max(12, w / 44)));
  makeSoftBody(world, { x: Math.min(w * 0.62, x2 + 170), y: Math.min(120, h * 0.22) }, 26, 8);
  makeRope(world, { x: Math.min(w * 0.78, x2 + 300), y: 36 }, 9, 18, true);
  makeFallingCircle(world, { x: Math.min(w * 0.55, 520), y: 60 }, 18, 1, "wood");
  makeFallingCircle(world, { x: Math.min(w * 0.66, 620), y: 40 }, 14, 1, "rubber");
  makeFallingCircle(world, { x: Math.min(w * 0.8, 760), y: 110 }, 20, 1, "metal");
  makeBox(world, { x: Math.min(w - 60, Math.max(w * 0.86, 820)), y: h - 90 }, 44, 44, 1, "wood");
  makeBox(world, { x: Math.min(w - 60, Math.max(w * 0.86, 820)), y: h - 134 }, 44, 44, 1, "stone");
  return world;
}

function buildClothDrape(world) {
  makeClothPatch(world, { x: world.width * 0.18, y: 40 }, 14, 9, 26);
  makeSoftBody(world, { x: world.width * 0.72, y: 130 }, 30, 10);
  makeFallingCircle(world, { x: world.width * 0.5, y: 50 }, 16, 1, "ice");
}

function buildRopeDrop(world) {
  makeRope(world, { x: world.width * 0.3, y: 30 }, 12, 20, true);
  makeRope(world, { x: world.width * 0.55, y: 30 }, 10, 20, false);
  makeSoftBody(world, { x: world.width * 0.78, y: 110 }, 26, 8);
  makeFallingCircle(world, { x: world.width * 0.42, y: 60 }, 15, 1, "rubber");
}

function buildBallRain(world) {
  const rng = world.rng;
  const materials = ["wood", "rubber", "metal", "ice", "stone", "default"];
  for (let i = 0; i < 40; i += 1) {
    const x = 30 + rng.next() * Math.max(1, world.width - 60);
    const y = 20 + rng.next() * 200;
    const r = 8 + rng.next() * 14;
    makeFallingCircle(world, { x, y }, r, 1, materials[i % materials.length]);
  }
}

function buildStackCorner(world) {
  const baseX = world.width - 90;
  makeBox(world, { x: baseX, y: world.height - 24 }, 46, 46, 1, "wood");
  makeBox(world, { x: baseX, y: world.height - 70 }, 46, 46, 1, "stone");
  makeBox(world, { x: baseX, y: world.height - 116 }, 46, 46, 1, "metal");
  makePolygon(world, { x: baseX - 70, y: world.height - 30 }, [{ x: -26, y: 18 }, { x: 26, y: 18 }, { x: 0, y: -24 }], 1, "rubber");
  makeFallingCircle(world, { x: world.width * 0.3, y: 60 }, 18, 1, "wood");
  makeClothPatch(world, { x: 40, y: 40 }, 8, 5, 24);
}

function buildStress(world) {
  const rng = world.rng;
  const materials = ["wood", "rubber", "metal", "ice", "stone", "default"];
  // Seeded jittered grid: positions come from the rng but start non-overlapping, so the pile forms by falling rather than by resolving deep initial overlap.
  const cols = Math.max(1, Math.floor(Math.sqrt(STRESS_BODY_COUNT * world.width / Math.max(1, world.height))));
  const rows = Math.ceil(STRESS_BODY_COUNT / cols);
  const cellW = world.width / cols;
  const cellH = world.height / rows;
  const maxR = Math.max(1.5, Math.min(cellW, cellH) * 0.45);
  for (let i = 0; i < STRESS_BODY_COUNT; i += 1) {
    const col = i % cols; const row = Math.floor(i / cols);
    const r = Math.min(5 + rng.next() * 5, maxR);
    const x = (col + 0.5) * cellW + (rng.next() - 0.5) * Math.max(0, cellW - 2 * r);
    const y = (row + 0.5) * cellH + (rng.next() - 0.5) * Math.max(0, cellH - 2 * r);
    makeFallingCircle(world, { x, y }, r, 1, materials[i % materials.length]);
  }
}

/**
 * Clear the world and rebuild it as the named seeded preset at tick zero. Throws on an unknown preset name. Every position comes from the world seed and size only.
 */
export function buildPreset(world, name) {
  if (!PRESET_NAMES.includes(name)) throw new Error(`unknown preset: ${name}`);
  clearWorld(world);
  world.preset = name;
  switch (name) {
    case "opening": createOpeningScene(world); break;
    case "cloth-drape": buildClothDrape(world); break;
    case "rope-drop": buildRopeDrop(world); break;
    case "ball-rain": buildBallRain(world); break;
    case "stack-corner": buildStackCorner(world); break;
    case "stress": buildStress(world); break;
    default: throw new Error(`unknown preset: ${name}`);
  }
  return world;
}

/** Alias of buildPreset. */
export const applyPreset = buildPreset;

/** Return the preset names in menu order. */
export function presetNames() { return [...PRESET_NAMES]; }
