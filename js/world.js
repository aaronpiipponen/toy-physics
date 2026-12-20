// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, makeSoftBodyLoop, makeRope, pinParticle, breakStretchedConstraints, solveClothConstraints } from "./cloth.js";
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

/** Return the gap in pixels between the world floor and the bottom of the canvas. */
export const FLOOR_INSET = 48;

/**
 * Create a world and populate it with the seeded opening scene. `nextId` hands every particle and
 * body a unique integer id in build order. `grab` is null or `{ target, point }`, where the target
 * is the grabbed particle or body object. It is transient input state, never part of a saved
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
    settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: {}, windX: 300, windY: 0, windGust: 0.6, windPeriod: 4, stretchLimit: 1.5 },
    particles: [],
    constraints: [],
    bodies: [],
  };
  createOpeningState(world);
  return world;
}

/** Populate a world with the opening cloth patches, seeded soft-body loop and rope, and falling circles. */
export function createOpeningState(world) {
  makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
  makeClothPatch(world, { x: 20, y: 60 }, 4, 4, 24);
  const softCenter = { x: 100 + world.rng.next() * 50, y: 280 + world.rng.next() * 30 };
  const softBody = makeSoftBodyLoop(world, softCenter, 10, 22);
  pinParticle(world, softBody[0]);
  const ropeStart = { x: 230 + world.rng.next() * 30, y: 250 + world.rng.next() * 30 };
  makeRope(world, ropeStart, 8, 14, true, false);
  makeFallingCircle(world, { x: 200, y: 80 }, 18);
  makeFallingCircle(world, { x: 320, y: 40 }, 14);
  makeFallingCircle(world, { x: 420, y: 120 }, 22);
  return world;
}

/**
 * Integrate verlet particles for one substep with gravity, damping and wind. Wind adds
 * `windX * gust * dt * dt` to the x position delta and `windY * gust * dt * dt` to the y delta,
 * where gust is `1 + windGust * sin(2π * tick / (120 * windPeriod))` and is shared by both
 * substeps of a tick. A particle's kind may carry `gravityY` or `damping` overrides in
 * `world.settings.kinds`, and each defined override replaces the world value for that particle,
 * including zero.
 */
function integrateParticles(world, dt) {
  const gust = 1 + world.settings.windGust * Math.sin((world.tick * FIXED_DT * Math.PI * 2) / world.settings.windPeriod);
  const windStepX = world.settings.windX * gust * dt * dt;
  const windStepY = world.settings.windY * gust * dt * dt;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const override = world.settings.kinds[particle.kind] ?? {};
    const gravityY = override.gravityY ?? world.settings.gravityY;
    const damping = override.damping ?? world.settings.damping;
    const gravityStep = gravityY * dt * dt;
    const vx = (particle.position.x - particle.previous.x) * damping;
    const vy = (particle.position.y - particle.previous.y) * damping;
    particle.previous.x = particle.position.x;
    particle.previous.y = particle.position.y;
    particle.position.x += vx + windStepX;
    particle.position.y += vy + gravityStep + windStepY;
  }
}

/**
 * Pull the grabbed target toward the grab point for one substep. A particle moves part of the way
 * with no velocity left over. A body is woken and its velocity eases toward the point. Its position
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
  const floorY = world.height - FLOOR_INSET;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    if (particle.position.y > floorY) {
      particle.position.y = floorY;
      particle.previous.y = floorY;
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

/** Clamp bodies inside the world walls and above the floor. */
function collideBodies(world) {
  const floorY = world.height - FLOOR_INSET;
  for (const body of world.bodies) {
    if (body.position.x - body.radius < 0) {
      body.position.x = body.radius;
      body.velocity.x = Math.abs(body.velocity.x);
    } else if (body.position.x + body.radius > world.width) {
      body.position.x = world.width - body.radius;
      body.velocity.x = -Math.abs(body.velocity.x);
    }
    if (body.position.y + body.radius > floorY) {
      body.position.y = floorY - body.radius;
    }
  }
}

/**
 * Advance the world by exactly one fixed tick. Each substep integrates particles, pulls the grab,
 * steps the falling bodies, breaks constraints past the stretch limit, solves distance constraints
 * `world.settings.constraintIterations` times and clamps particles and bodies to the walls.
 */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    integrateParticles(world, dt);
    pullGrab(world);
    stepFallingBodies(world, dt, world.height - FLOOR_INSET);
    breakStretchedConstraints(world);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
}
