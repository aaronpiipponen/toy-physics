// Headless deterministic check for the opening world state.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, SEED } from "./js/world.js";
import "./js/cloth.js";
import { makeFallingCircle } from "./js/bodies.js";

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
const makerWorld = createWorld(SEED, 960, 540);
const makerBody = makeFallingCircle(makerWorld, { x: 100, y: 100 }, 20, 2);
const expectedMass = 2 * Math.PI * 400;
const expectedInertia = 0.5 * expectedMass * 400;
if (makerBody.density !== 2) throw new Error("rigid circle density differs from the passed value");
if (Math.abs(makerBody.mass - expectedMass) > 1e-9 * expectedMass) {
  throw new Error("rigid circle mass differs from density times pi times radius squared");
}
if (Math.abs(makerBody.inertia - expectedInertia) > 1e-9 * expectedInertia) {
  throw new Error("rigid circle inertia differs from one half times mass times radius squared");
}
if (makerBody.angle !== 0 || makerBody.angularVelocity !== 0) {
  throw new Error("rigid circle angle or angular velocity is not zero");
}

const floorWorld = createWorld(SEED, 960, 540);
const floorBody = makeFallingCircle(floorWorld, { x: 200, y: 520 }, 20);
floorBody.velocity.x = 60;
floorBody.angularVelocity = 0;
for (let tick = 0; tick < 10; tick += 1) stepWorld(floorWorld);
const slipAfterTenTicks = Math.abs(
  floorBody.velocity.x - floorBody.angularVelocity * floorBody.radius,
);
if (!(slipAfterTenTicks < 30)) throw new Error("floor friction leaves the slip magnitude at 30 or above");
if (!(floorBody.angularVelocity > 0)) throw new Error("floor friction leaves angular velocity at zero or below");
for (let tick = 0; tick < 590; tick += 1) stepWorld(floorWorld);
if (Math.abs(floorBody.position.y - (540 - 20)) > 1e-9) {
  throw new Error("floor body center is not one radius above the floor at tick 600");
}
if (floorBody.velocity.y !== 0) throw new Error("floor body vertical velocity is not zero at tick 600");
console.log("ok");
