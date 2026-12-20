// The DOM free fixed step world, its step loop and its plain-data serialization.
import { createRng } from "./rng.js";
import { makeClothPatch, solveClothConstraints } from "./cloth.js";
import { makeFallingCircle, stepFallingBodies, wakeBody } from "./bodies.js";

/** Return the fixed duration in seconds of one simulation tick. */
export const FIXED_DT = 1 / 120;

/** Return the number of substeps in one fixed tick. */
export const SUBSTEPS = 2;

/** Return the fixed seed of the opening scene. */
export const SEED = 1234;

/** Return the share of the remaining gap a grab closes in one substep, from 0 to 1. */
export const GRAB_EASE = 0.25;

/** Return the rate in 1/s at which a grabbed body's target velocity closes its gap to the pointer. */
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

/** Return a detached copy of plain arrays and plain objects, leaving primitives unchanged. */
function clonePlain(value) {
  if (Array.isArray(value)) return value.map(clonePlain);
  if (value !== null && typeof value === "object") {
    const copy = {};
    for (const key of Object.keys(value)) copy[key] = clonePlain(value[key]);
    return copy;
  }
  return value;
}

/**
 * Return a plain-data copy of a world's saved state: its seed, tick, dimensions, next id,
 * settings, particles, constraints and bodies. Constraint endpoints are written as particle ids.
 * The seeded generator, `grab` and `recordedEvents` are omitted; every plain field on a particle,
 * constraint or body is copied.
 */
export function serializeWorld(world) {
  return {
    seed: world.seed,
    tick: world.tick,
    width: world.width,
    height: world.height,
    nextId: world.nextId,
    settings: clonePlain(world.settings),
    particles: world.particles.map(clonePlain),
    constraints: world.constraints.map((constraint) => {
      const { a, b, ...fields } = constraint;
      return { a: a.id, b: b.id, ...clonePlain(fields) };
    }),
    bodies: world.bodies.map(clonePlain),
  };
}

/**
 * Build a fresh world from data produced by `serializeWorld`, with no opening scene, a null
 * grab and empty recorded events. Each constraint endpoint names a particle in the new particle
 * list. Throws when an endpoint id does not name a particle.
 */
export function deserializeWorld(data) {
  const particles = data.particles.map(clonePlain);
  const constraints = data.constraints.map((constraint) => {
    const { a, b, ...fields } = constraint;
    const particleA = particles.find((particle) => particle.id === a);
    if (particleA === undefined) throw new Error(`constraint endpoint ${a} does not name a particle`);
    const particleB = particles.find((particle) => particle.id === b);
    if (particleB === undefined) throw new Error(`constraint endpoint ${b} does not name a particle`);
    return { a: particleA, b: particleB, ...clonePlain(fields) };
  });
  return {
    seed: data.seed,
    rng: createRng(data.seed),
    tick: data.tick,
    width: data.width,
    height: data.height,
    nextId: data.nextId,
    grab: null,
    recordedEvents: [],
    settings: clonePlain(data.settings),
    particles,
    constraints,
    bodies: data.bodies.map(clonePlain),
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
