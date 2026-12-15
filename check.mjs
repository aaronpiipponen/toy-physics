// Headless deterministic check for the opening world state.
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

if (PRESETS[0].name !== "Opening") throw new Error("opening preset is not the first preset");
const presetFirst = createWorld(SEED, 960, 540);
PRESETS[0].build(presetFirst);
const presetSecond = createWorld(SEED, 960, 540);
PRESETS[0].build(presetSecond);
const presetA = snapshot(presetFirst);
const presetB = snapshot(presetSecond);
if (
  presetA.particles.length === 0 ||
  presetA.bodies.length === 0 ||
  presetA.particles.length !== presetB.particles.length ||
  presetA.bodies.length !== presetB.bodies.length ||
  JSON.stringify(presetA) !== JSON.stringify(presetB)
) {
  throw new Error("opening preset build differs between two worlds");
}
const plainOpening = createWorld(SEED, 960, 540);
if (
  presetA.particles.length !== plainOpening.particles.length ||
  presetA.bodies.length !== plainOpening.bodies.length
) {
  throw new Error("opening preset counts differ from the plain opening counts");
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
console.log("ok");
