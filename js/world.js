// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, unpinParticle, solveClothConstraints } from "./cloth.js";
import { makeFallingCircle, stepFallingBodies, wakeBody, bodyOutline } from "./bodies.js";
import { recordTrails } from "./trails.js";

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
 * as `js/events.js` describes. `settings.wind` is the `{ x, y }` acceleration in world units per
 * second squared applied to unpinned particles, and `settings.damping` is the per-substep velocity
 * multiplier.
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
    settings: { gravityY: 900, damping: 0.9999, wind: { x: 300, y: 0 }, constraintIterations: 3 },
    particles: [],
    constraints: [],
    bodies: [],
  };
  createOpeningState(world);
  return world;
}

/** Populate a world with the corner-anchored opening cloth patch and rolling falling circles. */
export function createOpeningState(world) {
  const patch = makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
  for (const particle of patch.slice(1, 10)) unpinParticle(world, particle);
  const firstCircle = makeFallingCircle(world, { x: 200, y: 80 }, 18);
  firstCircle.velocity.x = 60;
  const secondCircle = makeFallingCircle(world, { x: 320, y: 40 }, 14);
  secondCircle.velocity.x = -75;
  const thirdCircle = makeFallingCircle(world, { x: 420, y: 120 }, 22);
  thirdCircle.velocity.x = 90;
  return world;
}

/**
 * Set the world bounds and clamp every body inside them using its outline radius. A body beyond
 * an edge is placed on that edge and its velocity along that axis is reversed to point back inside.
 * A body already inside the bounds keeps its position and velocity.
 */
export function resizeWorld(world, width, height) {
  world.width = width;
  world.height = height;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    const radius = outline.radius;
    if (body.position.x < radius) {
      body.position.x = radius;
      body.velocity.x = Math.abs(body.velocity.x);
    } else if (body.position.x > width - radius) {
      body.position.x = width - radius;
      body.velocity.x = -Math.abs(body.velocity.x);
    }
    if (body.position.y < radius) {
      body.position.y = radius;
      body.velocity.y = Math.abs(body.velocity.y);
    } else if (body.position.y > height - radius) {
      body.position.y = height - radius;
      body.velocity.y = -Math.abs(body.velocity.y);
    }
  }
}

/** Integrate verlet particles for one substep with gravity, damping and wind. */
function integrateParticles(world, dt) {
  const gravityStep = world.settings.gravityY * dt * dt;
  const windX = world.settings.wind.x * dt * dt;
  const windY = world.settings.wind.y * dt * dt;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const vx = (particle.position.x - particle.previous.x) * world.settings.damping;
    const vy = (particle.position.y - particle.previous.y) * world.settings.damping;
    particle.previous.x = particle.position.x;
    particle.previous.y = particle.position.y;
    particle.position.x += vx + windX;
    particle.position.y += vy + gravityStep + windY;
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
  recordTrails(world);
  world.tick += 1;
}
