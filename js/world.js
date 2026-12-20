// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, solveClothConstraints } from "./cloth.js";
import { MATERIALS, makeFallingCircle, stepFallingBodies, wakeBody } from "./bodies.js";

/** Fixed duration in seconds of one simulation tick. */
export const FIXED_DT = 1 / 120;

/** Number of substeps in one fixed tick. */
export const SUBSTEPS = 2;

/** Fixed seed of the opening scene. */
export const SEED = 1234;

/** Share of the remaining gap a grab closes in one substep, from 0 to 1. */
export const GRAB_EASE = 0.25;

/** Rate in 1/s at which a grabbed body's target velocity closes its gap to the pointer. */
export const GRAB_PULL_RATE = 12;

/**
 * Create a world and populate it with the seeded opening scene. `nextId` hands every particle and
 * body a unique integer id in build order. `grab` is null or `{ target, point }`, where the target
 * is the grabbed particle or body object; it is transient input state, never part of a saved
 * scenario, and a load or reset clears it. `recordedEvents` holds the input events applied so far,
 * as `js/events.js` describes.
 */
export function createWorld(seed, width, height) {
  const world = {
    seed,
    rng: createRng(seed),
    tick: 0,
    width,
    height,
    nextId: 0,
    grab: null,
    recordedEvents: [],
    settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 },
    particles: [],
    constraints: [],
    bodies: [],
  };
  createOpeningState(world);
  return world;
}

const SCENARIO_VERSION = 1;

/** Return a plain scenario snapshot of the world with the format version, seed, tick, next id, settings, particles, constraints with particle id endpoints and rest lengths, and bodies. The snapshot omits canvas width and height, the generator, grab and recorded events. */
export function serializeWorld(world) {
  const particles = world.particles.map((particle) => ({
    ...particle,
    position: { ...particle.position },
    previous: { ...particle.previous },
  }));
  const constraints = world.constraints.map((constraint) => ({
    ...constraint,
    a: constraint.a.id,
    b: constraint.b.id,
  }));
  const bodies = world.bodies.map((body) => ({
    ...body,
    position: { ...body.position },
    velocity: { ...body.velocity },
  }));
  return {
    version: SCENARIO_VERSION,
    seed: world.seed,
    tick: world.tick,
    nextId: world.nextId,
    settings: { ...world.settings },
    particles,
    constraints,
    bodies,
  };
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function isPoint(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) && isFiniteNumber(value.x) && isFiniteNumber(value.y);
}

/**
 * Build a fresh world at the given canvas width and height from a scenario snapshot. Throws on a
 * non-object document, an unknown format version, a non-numeric seed, tick or nextId, settings
 * without numeric gravityY, damping and constraintIterations, non-array particles, constraints or
 * bodies, and a particle, body or constraint with an invalid shape. The world gets a fresh
 * generator from the saved seed, a null grab and no recorded events, and constraint endpoints
 * resolve to the rebuilt particles.
 */
export function deserializeWorld(data, width, height) {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("not a scenario document");
  }
  if (data.version !== SCENARIO_VERSION) {
    throw new Error(`unknown scenario version: ${data.version}`);
  }
  if (!isFiniteNumber(data.seed) || !isFiniteNumber(data.tick) || !isFiniteNumber(data.nextId)) {
    throw new Error("invalid scenario: seed, tick and nextId must be numbers");
  }
  const settings = data.settings;
  if (
    settings === null ||
    typeof settings !== "object" ||
    Array.isArray(settings) ||
    !isFiniteNumber(settings.gravityY) ||
    !isFiniteNumber(settings.damping) ||
    !isFiniteNumber(settings.constraintIterations)
  ) {
    throw new Error("invalid scenario: settings must carry numeric gravityY, damping and constraintIterations");
  }
  if (!Array.isArray(data.particles) || !Array.isArray(data.constraints) || !Array.isArray(data.bodies)) {
    throw new Error("invalid scenario: particles, constraints and bodies must be arrays");
  }
  for (const particle of data.particles) {
    if (
      particle === null ||
      typeof particle !== "object" ||
      Array.isArray(particle) ||
      !isFiniteNumber(particle.id) ||
      !isPoint(particle.position) ||
      !isPoint(particle.previous) ||
      typeof particle.pinned !== "boolean"
    ) {
      throw new Error("invalid scenario: bad particle");
    }
  }
  for (const body of data.bodies) {
    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      !isFiniteNumber(body.id) ||
      !isPoint(body.position) ||
      !isPoint(body.velocity) ||
      typeof body.kind !== "string" ||
      body.kind === "" ||
      !isFiniteNumber(body.radius) ||
      !isFiniteNumber(body.density) ||
      typeof body.material !== "string" ||
      !Object.hasOwn(MATERIALS, body.material) ||
      typeof body.sleeping !== "boolean"
    ) {
      throw new Error("invalid scenario: bad body");
    }
  }
  const particleIds = new Set(data.particles.map((particle) => particle.id));
  for (const constraint of data.constraints) {
    if (
      constraint === null ||
      typeof constraint !== "object" ||
      Array.isArray(constraint) ||
      !isFiniteNumber(constraint.a) ||
      !isFiniteNumber(constraint.b) ||
      !particleIds.has(constraint.a) ||
      !particleIds.has(constraint.b) ||
      !isFiniteNumber(constraint.rest)
    ) {
      throw new Error("invalid scenario: bad constraint");
    }
  }
  const particles = data.particles.map((particle) => ({
    ...particle,
    position: { x: particle.position.x, y: particle.position.y },
    previous: { x: particle.previous.x, y: particle.previous.y },
  }));
  const particlesById = new Map(particles.map((particle) => [particle.id, particle]));
  const constraints = data.constraints.map((constraint) => ({
    ...constraint,
    a: particlesById.get(constraint.a),
    b: particlesById.get(constraint.b),
  }));
  const bodies = data.bodies.map((body) => ({
    ...body,
    position: { x: body.position.x, y: body.position.y },
    velocity: { x: body.velocity.x, y: body.velocity.y },
  }));
  return {
    seed: data.seed,
    rng: createRng(data.seed),
    tick: data.tick,
    width,
    height,
    nextId: data.nextId,
    grab: null,
    recordedEvents: [],
    settings: { ...settings },
    particles,
    constraints,
    bodies,
  };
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

/**
 * Pull the grabbed target toward the grab point for one substep. A particle moves part of the way
 * with no velocity left over. A body is woken and its velocity eases toward the point; its position
 * is never set, so it stays a live body.
 */
function pullGrab(world) {
  if (world.grab === null) return;
  const { target, point } = world.grab;
  if ("velocity" in target) {
    wakeBody(target);
    const wantX = (point.x - target.position.x) * GRAB_PULL_RATE;
    const wantY = (point.y - target.position.y) * GRAB_PULL_RATE;
    target.velocity.x += (wantX - target.velocity.x) * GRAB_EASE;
    target.velocity.y += (wantY - target.velocity.y) * GRAB_EASE;
    return;
  }
  target.position.x += (point.x - target.position.x) * GRAB_EASE;
  target.position.y += (point.y - target.position.y) * GRAB_EASE;
  target.previous.x = target.position.x;
  target.previous.y = target.position.y;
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
    pullGrab(world);
    stepFallingBodies(world, dt);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
}
