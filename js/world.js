// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, solveClothConstraints } from "./cloth.js";
import { makeFallingCircle, stepFallingBodies } from "./bodies.js";

/** Return the fixed duration in seconds of one simulation tick. */
export const FIXED_DT = 1 / 120;

/** Return the number of substeps in one fixed tick. */
export const SUBSTEPS = 2;

/** Return the fixed seed of the opening scene. */
export const SEED = 1234;

/** Return the scenario format version written by serializeWorld. */
export const SCENARIO_VERSION = 1;

/** Copy a world into a plain object with constraint endpoints as particle indices. */
export function serializeWorld(world) {
  return {
    version: SCENARIO_VERSION,
    seed: world.seed,
    tick: world.tick,
    width: world.width,
    height: world.height,
    settings: { ...world.settings },
    particles: world.particles.map((particle) => ({
      position: { x: particle.position.x, y: particle.position.y },
      previous: { x: particle.previous.x, y: particle.previous.y },
      pinned: particle.pinned,
    })),
    constraints: world.constraints.map((constraint) => {
      const a = world.particles.indexOf(constraint.a);
      const b = world.particles.indexOf(constraint.b);
      if (a === -1 || b === -1) throw new Error("constraint endpoint is not a world particle");
      return { a, b, rest: constraint.rest };
    }),
    bodies: world.bodies.map((body) => ({
      kind: body.kind,
      position: { x: body.position.x, y: body.position.y },
      velocity: { x: body.velocity.x, y: body.velocity.y },
      radius: body.radius,
    })),
  };
}

/** Build a world from serialized data, throwing an error that names an offending field. */
export function deserializeWorld(data) {
  const fail = (field) => { throw new Error(`invalid scenario field: ${field}`); };
  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const isNumber = (value) => Number.isFinite(value);
  if (!isObject(data)) fail("data");
  if (data.version !== SCENARIO_VERSION) throw new Error(`unsupported scenario version: ${data.version} (expected ${SCENARIO_VERSION})`);
  if (!isNumber(data.seed)) fail("seed");
  if (!isNumber(data.tick)) fail("tick");
  if (!Number.isInteger(data.tick) || data.tick < 0) fail("tick");
  if (!isNumber(data.width)) fail("width");
  if (!Number.isInteger(data.width) || data.width < 0) fail("width");
  if (!isNumber(data.height)) fail("height");
  if (!Number.isInteger(data.height) || data.height < 0) fail("height");
  if (!isObject(data.settings)) fail("settings");
  if (!isNumber(data.settings.gravityY)) fail("settings.gravityY");
  if (!isNumber(data.settings.damping)) fail("settings.damping");
  if (!isNumber(data.settings.constraintIterations)) fail("settings.constraintIterations");
  if (!Number.isInteger(data.settings.constraintIterations) || data.settings.constraintIterations < 0) fail("settings.constraintIterations");
  if (!Array.isArray(data.particles)) fail("particles");
  if (!Array.isArray(data.constraints)) fail("constraints");
  if (!Array.isArray(data.bodies)) fail("bodies");
  for (const particle of data.particles) {
    if (!isObject(particle) || !isObject(particle.position) || !isNumber(particle.position.x) || !isNumber(particle.position.y)) fail("particles.position");
    if (!isObject(particle.previous) || !isNumber(particle.previous.x) || !isNumber(particle.previous.y)) fail("particles.previous");
    if (typeof particle.pinned !== "boolean") fail("particles.pinned");
  }
  for (const body of data.bodies) {
    if (!isObject(body) || body.kind !== "circle") fail("bodies.kind");
    if (!isObject(body.position) || !isNumber(body.position.x) || !isNumber(body.position.y)) fail("bodies.position");
    if (!isObject(body.velocity) || !isNumber(body.velocity.x) || !isNumber(body.velocity.y)) fail("bodies.velocity");
    if (!isNumber(body.radius)) fail("bodies.radius");
    if (body.radius <= 0) fail("bodies.radius");
  }
  for (const constraint of data.constraints) {
    if (!isObject(constraint)) fail("constraints");
    if (!Number.isInteger(constraint.a) || constraint.a < 0 || constraint.a >= data.particles.length) fail("constraints.a");
    if (!Number.isInteger(constraint.b) || constraint.b < 0 || constraint.b >= data.particles.length) fail("constraints.b");
    if (!isNumber(constraint.rest)) fail("constraints.rest");
    if (constraint.rest < 0) fail("constraints.rest");
  }
  const world = createWorld(data.seed, data.width, data.height);
  world.tick = data.tick;
  world.settings = { ...data.settings };
  world.particles = data.particles.map((particle) => ({
    position: { x: particle.position.x, y: particle.position.y },
    previous: { x: particle.previous.x, y: particle.previous.y },
    pinned: particle.pinned,
  }));
  world.bodies = data.bodies.map((body) => ({
    kind: body.kind,
    position: { x: body.position.x, y: body.position.y },
    velocity: { x: body.velocity.x, y: body.velocity.y },
    radius: body.radius,
  }));
  world.constraints = data.constraints.map((constraint) => ({
    a: world.particles[constraint.a],
    b: world.particles[constraint.b],
    rest: constraint.rest,
  }));
  return world;
}

/** Create a world and populate it with the seeded opening scene. */
export function createWorld(seed, width, height) {
  const world = {
    seed,
    rng: createRng(seed),
    tick: 0,
    width,
    height,
    settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 },
    recordedEvents: [],
    particles: [],
    constraints: [],
    bodies: [],
  };
  createOpeningState(world);
  return world;
}

/** Populate a world with the seeded opening cloth patch and falling circles. */
export function createOpeningState(world) {
  makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
  makeFallingCircle(world, { x: 200, y: 80 }, 18);
  makeFallingCircle(world, { x: 320, y: 40 }, 14);
  makeFallingCircle(world, { x: 420, y: 120 }, 22);
  return world;
}

/** Integrate verlet particles for one substep with gravity and damping. */
function integrateParticles(world, dt) {
  const gravityStep = world.settings.gravityY * dt * dt;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const vx = (particle.position.x - particle.previous.x) * world.settings.damping;
    const vy = (particle.position.y - particle.previous.y) * world.settings.damping;
    particle.previous.x = particle.position.x;
    particle.previous.y = particle.position.y;
    particle.position.x += vx;
    particle.position.y += vy + gravityStep;
  }
}

/** Clamp particles inside the world walls and floor. */
function collideParticles(world) {
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    if (particle.position.y > world.height) {
      particle.position.y = world.height;
      particle.previous.y = world.height;
    }
    if (particle.position.x < 0) {
      particle.position.x = 0;
      particle.previous.x = 0;
    } else if (particle.position.x > world.width) {
      particle.position.x = world.width;
      particle.previous.x = world.width;
    }
  }
}

/** Clamp bodies inside the world walls. */
function collideBodies(world) {
  for (const body of world.bodies) {
    if (body.position.x - body.radius < 0) {
      body.position.x = body.radius;
      body.velocity.x = Math.abs(body.velocity.x);
    } else if (body.position.x + body.radius > world.width) {
      body.position.x = world.width - body.radius;
      body.velocity.x = -Math.abs(body.velocity.x);
    }
    if (body.position.y + body.radius > world.height) {
      body.position.y = world.height - body.radius;
    }
  }
}

/** Advance the world by exactly one fixed tick. */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    integrateParticles(world, dt);
    stepFallingBodies(world, dt);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
}
