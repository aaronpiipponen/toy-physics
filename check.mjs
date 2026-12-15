// Headless deterministic check for the opening world state.
import { createRng } from "./js/rng.js";
import { createWorld, stepWorld, FIXED_DT, SUBSTEPS, SEED } from "./js/world.js";
import "./js/cloth.js";
import { makeFallingCircle, stepRigidBodies } from "./js/bodies.js";

function snapshot(world) {
  return {
    particles: world.particles.map((particle) => ({ ...particle.position })),
    bodies: world.bodies.map((body) => ({ ...body.position, angle: body.angle, angularVelocity: body.angularVelocity })),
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
for (const body of first.bodies) {
  if (body.position.y !== 540 - body.radius) {
    throw new Error(`body at y ${body.position.y} does not rest on the floor for radius ${body.radius}`);
  }
}
const firstBody = first.bodies[0];
const expectedMass = Math.PI * firstBody.radius * firstBody.radius;
if (firstBody.angle !== 0 || firstBody.angularVelocity !== 0) {
  throw new Error(`body angle ${firstBody.angle} and angular velocity ${firstBody.angularVelocity} are not zero`);
}
if (firstBody.mass !== expectedMass) {
  throw new Error(`body mass ${firstBody.mass} does not equal ${expectedMass}`);
}
if (firstBody.inertia !== 0.5 * expectedMass * firstBody.radius * firstBody.radius) {
  throw new Error(`body inertia ${firstBody.inertia} does not equal ${0.5 * expectedMass * firstBody.radius * firstBody.radius}`);
}
for (let index = 0; index < first.bodies.length; index += 1) {
  const body = first.bodies[index];
  if (index > 0 && body.id !== first.bodies[index - 1].id + 1) {
    throw new Error(`body ${index} id ${body.id} does not follow id ${first.bodies[index - 1].id} by one`);
  }
  if (first.bodies.slice(0, index).some((other) => other.id === body.id)) {
    throw new Error(`body ${index} id ${body.id} repeats an earlier body id`);
  }
}
const lastBody = first.bodies[first.bodies.length - 1];
if (first.nextId !== lastBody.id + 1) {
  throw new Error(`world nextId ${first.nextId} does not equal last body id ${lastBody.id} plus one`);
}
const idWorld = createWorld(SEED, 960, 540);
const expectedId = idWorld.nextId;
const madeBody = makeFallingCircle(idWorld, { x: 100, y: 100 }, 10);
if (madeBody.id !== expectedId) {
  throw new Error(`made body id ${madeBody.id} does not equal ${expectedId}`);
}
if (idWorld.nextId !== expectedId + 1) {
  throw new Error(`world nextId ${idWorld.nextId} does not equal made body id ${madeBody.id} plus one`);
}
const contactWorld = createWorld(SEED, 960, 540);
const contactBody = contactWorld.bodies[0];
contactBody.position.y = contactWorld.height - contactBody.radius;
contactBody.velocity = { x: 100, y: 100 };
stepRigidBodies(contactWorld, FIXED_DT / SUBSTEPS);
if (!(contactBody.velocity.y < 0 && Math.abs(Math.abs(contactBody.velocity.y) - 100 * 0.2) <= 2)) {
  throw new Error(`floor restitution produced velocity.y ${contactBody.velocity.y}, expected a negative value near ${-100 * 0.2}`);
}
if (Math.abs(contactBody.velocity.x - 100 * 0.99 * 0.6) > 2) {
  throw new Error(`floor friction produced velocity.x ${contactBody.velocity.x}, expected a value near ${100 * 0.99 * 0.6}`);
}
const angleWorld = createWorld(SEED, 960, 540);
const angleBody = angleWorld.bodies[0];
angleBody.angle = 0.25;
angleBody.angularVelocity = 2;
angleBody.position = { x: 480, y: 100 };
stepRigidBodies(angleWorld, FIXED_DT / SUBSTEPS);
const expectedAngle = 0.25 + 2 * (FIXED_DT / SUBSTEPS);
if (Math.abs(angleBody.angle - expectedAngle) > 0.001) {
  throw new Error(`angle advance produced angle ${angleBody.angle}, expected a value near ${expectedAngle}`);
}
const densityWorld = createWorld(SEED, 960, 540);
const expectedDensityId = densityWorld.nextId;
const densityBody = makeFallingCircle(densityWorld, { x: 100, y: 100 }, 10, 2);
if (densityBody.id !== expectedDensityId) {
  throw new Error(`density body id ${densityBody.id} does not equal ${expectedDensityId}`);
}
if (densityBody.density !== 2) {
  throw new Error(`density body density ${densityBody.density} does not equal 2`);
}
if (densityBody.material !== "default") {
  throw new Error(`density body material ${densityBody.material} does not equal default`);
}
const expectedDensityMass = 2 * Math.PI * 10 * 10;
if (densityBody.mass !== expectedDensityMass) {
  throw new Error(`density body mass ${densityBody.mass} does not equal ${expectedDensityMass}`);
}
if (densityBody.inertia !== 0.5 * densityBody.mass * 10 * 10) {
  throw new Error(`density body inertia ${densityBody.inertia} does not equal ${0.5 * densityBody.mass * 10 * 10}`);
}
const wallWorld = createWorld(SEED, 960, 540);
const wallBody = wallWorld.bodies[0];
wallBody.position = { x: wallBody.radius + 1, y: 100 };
wallBody.velocity = { x: -300, y: 0 };
stepWorld(wallWorld);
if (wallBody.position.x < wallBody.radius) {
  throw new Error(`side wall contact produced position.x ${wallBody.position.x}, expected at least radius ${wallBody.radius}`);
}
if (!(wallBody.velocity.x > 0)) {
  throw new Error(`side wall contact produced velocity.x ${wallBody.velocity.x}, expected a positive value`);
}
console.log("ok");
