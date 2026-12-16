// Headless deterministic check for the opening world state and preset scenes.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import { PRESETS } from "./js/scenarios.js";
import "./js/cloth.js";
import "./js/bodies.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position })),
  };
}

const first = createWorld(SEED, 960, 540);
const second = createWorld(SEED, 960, 540);
const rng = createRng(SEED);
if (!(rng.next() >= 0 && rng.next() >= 0)) throw new Error("seeded generator returned a negative value");
for (let tick = 0; tick < 600; tick += 1) {
  stepWorld(first);
  stepWorld(second);
}
const a = snapshot(first);
const b = snapshot(second);
if (a.particles.length === 0 || a.bodies.length === 0 || a.particles.length !== b.particles.length) {
  throw new Error("opening state counters are zero or mismatched");
}
for (let index = 0; index < a.particles.length; index += 1) {
  if (JSON.stringify(a.particles[index]) !== JSON.stringify(b.particles[index])) {
    throw new Error(`particle ${index} differs at tick ${first.tick}`);
  }
}
for (let index = 0; index < a.bodies.length; index += 1) {
  if (JSON.stringify(a.bodies[index]) !== JSON.stringify(b.bodies[index])) {
    throw new Error(`body ${index} differs at tick ${first.tick}`);
  }
}
function buildPreset(preset) {
  const built = createWorld(SEED, 960, 540);
  preset.build(built);
  return built;
}

function serializedPositions(world) {
  return JSON.stringify(snapshot(world));
}

if (PRESETS.length !== 6) throw new Error("preset list does not hold six presets");
for (const preset of PRESETS) {
  const builtFirst = buildPreset(preset);
  const builtSecond = buildPreset(preset);
  if (serializedPositions(builtFirst) !== serializedPositions(builtSecond)) {
    throw new Error(`preset ${preset.name} builds differ`);
  }
  if (preset.name === "Stress" && builtFirst.bodies.length !== 2000) {
    throw new Error(`Stress holds ${builtFirst.bodies.length} bodies`);
  }
}

const resetPreset = PRESETS.find((preset) => preset.name === "Ball Rain");
const resetWorld = buildPreset(resetPreset);
const tickZero = serializedPositions(resetWorld);
for (let tick = 0; tick < 600; tick += 1) stepWorld(resetWorld);
const rebuilt = buildPreset(resetPreset);
if (rebuilt.tick !== 0) throw new Error("rebuilt preset tick is not zero");
if (serializedPositions(rebuilt) !== tickZero) {
  throw new Error("reset does not reproduce the selected preset tick zero positions");
}

console.log("ok");
