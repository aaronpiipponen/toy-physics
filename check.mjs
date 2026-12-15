// Headless deterministic check for the opening world state.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import { distance } from "./js/vec2.js";
import { makeRope, makeSoftBody } from "./js/cloth.js";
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
const tickZero = first.particles.map((particle) => ({ ...particle.position }));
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
for (let index = 0; index < first.particles.length; index += 1) {
  const particle = first.particles[index];
  if (!particle.pinned) continue;
  if (particle.position.x !== tickZero[index].x || particle.position.y !== tickZero[index].y) {
    throw new Error(`pinned particle ${index} moved from its tick zero position`);
  }
}
for (const constraint of first.constraints) {
  const length = distance(constraint.a.position, constraint.b.position);
  if (Math.abs(length - constraint.rest) > 2) {
    throw new Error(`constraint length ${length} differs from rest length ${constraint.rest} by more than 2 pixels`);
  }
}
const softCount = first.particles.filter((particle) => particle.kind === "soft").length;
if (softCount !== 8) throw new Error(`opening state holds ${softCount} soft particles, expected 8`);
const ropeCount = first.particles.filter((particle) => particle.kind === "rope").length;
if (ropeCount !== 10) throw new Error(`opening state holds ${ropeCount} rope particles, expected 10`);
const windWorld = createWorld(SEED, 960, 540);
const windTickZero = windWorld.particles.map((particle) => ({ ...particle.position }));
windWorld.settings.gravityY = 0;
windWorld.settings.kinds = {};
stepWorld(windWorld);
for (let index = 0; index < windWorld.particles.length; index += 1) {
  const particle = windWorld.particles[index];
  if (particle.pinned) continue;
  if (!(particle.position.x > windTickZero[index].x)) {
    throw new Error(`unpinned particle ${index} did not move in the wind direction`);
  }
}
const makerWorld = createWorld(SEED, 960, 540);
const ropeParticles = makeRope(makerWorld, { x: 100, y: 100 }, 4, 20, false, true);
if (ropeParticles.length !== 4 || ropeParticles[0].pinned || !ropeParticles[3].pinned) {
  throw new Error("rope maker pinning does not match pinStart and pinEnd");
}
const softParticles = makeSoftBody(makerWorld, { x: 300, y: 300 }, 28, 8);
const softSet = new Set(softParticles);
const softConstraintCount = makerWorld.constraints.filter(
  (constraint) => softSet.has(constraint.a) && softSet.has(constraint.b),
).length;
if (
  softParticles.length !== 8 ||
  !softParticles[0].pinned ||
  softParticles.slice(1).some((particle) => particle.pinned) ||
  softConstraintCount !== 20
) {
  throw new Error("soft body maker does not build a pinned top loop with 20 constraints");
}
const overridden = createWorld(SEED, 960, 540);
const overriddenTickZero = overridden.particles.map((particle) => ({ ...particle.position }));
overridden.settings.kinds = { cloth: { gravityY: 0 } };
overridden.settings.wind = { x: 0, y: 0 };
stepWorld(overridden);
if (overridden.settings.gravityY !== 900) throw new Error("world gravityY changed by the cloth override");
for (let index = 0; index < overridden.particles.length; index += 1) {
  const particle = overridden.particles[index];
  if (particle.kind !== "cloth") continue;
  if (particle.position.x !== overriddenTickZero[index].x || particle.position.y !== overriddenTickZero[index].y) {
    throw new Error(`cloth particle ${index} moved under a zero gravity override`);
  }
}
console.log("ok");
