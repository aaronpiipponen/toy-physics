// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, makeRope, makeSoftBodyLoop, solveClothConstraints } from "./cloth.js";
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
 * as `js/events.js` describes. `settings.kinds` maps a particle kind to optional `gravityY` and
 * `damping` values that replace the world values for particles of that kind. `settings.wind` is the
 * wind acceleration in pixels per second squared at full strength, applied along its direction to
 * every unpinned particle. `settings.windGust` is the fraction from 0 to 1 of the wind strength
 * that falls away at the low point of a cycle. `settings.windPeriod` is the cycle duration in
 * seconds and is positive. `settings.stretchLimit` is the extension in pixels beyond a constraint's
 * rest length at which the constraint breaks. The opening scene holds two cloth patches, three
 * falling circles, a pinned soft-body loop and a rope.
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
    settings: {
      gravityY: 900,
      damping: 0.99,
      constraintIterations: 3,
      kinds: {},
      wind: { x: -200, y: 0 },
      windGust: 1,
      windPeriod: 4,
      stretchLimit: 8,
    },
    particles: [],
    constraints: [],
    bodies: [],
  };
  createOpeningState(world);
  return world;
}

/** Populate a world with two fixed-position cloth patches, three fixed-position falling circles, and a seeded soft-body loop and rope. */
export function createOpeningState(world) {
  makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
  makeClothPatch(world, { x: 120, y: 260 }, 10, 6, 28);
  makeFallingCircle(world, { x: 200, y: 80 }, 18);
  makeFallingCircle(world, { x: 320, y: 40 }, 14);
  makeFallingCircle(world, { x: 420, y: 120 }, 22);
  const loopCenter = { x: 44 + (world.rng.next() - 0.5) * 16, y: 440 + (world.rng.next() - 0.5) * 16 };
  makeSoftBodyLoop(world, loopCenter, 24, 10, true);
  const ropeOrigin = { x: 100 + (world.rng.next() - 0.5) * 20, y: 430 + (world.rng.next() - 0.5) * 20 };
  makeRope(world, ropeOrigin, 8, 10, true, false);
  return world;
}

/**
 * Integrate verlet particles for one substep under gravity, wind and damping from world settings.
 * Gravity and wind are accelerations applied to every unpinned particle. Wind runs at full strength
 * at tick zero, falls smoothly to `1 - settings.windGust` of full strength halfway through
 * `settings.windPeriod`, and returns to full strength at the end of the period. The wind direction
 * lies along `settings.wind`. Pinned particles do not move. An entry in `settings.kinds` for a
 * particle's kind replaces the world gravity or damping for that kind.
 */
function integrateParticles(world, dt) {
  const seconds = world.tick * FIXED_DT;
  const gust =
    1 -
    (world.settings.windGust * (1 - Math.cos((2 * Math.PI * seconds) / world.settings.windPeriod))) / 2;
  const windXStep = world.settings.wind.x * gust * dt * dt;
  const windYStep = world.settings.wind.y * gust * dt * dt;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const override = world.settings.kinds[particle.kind];
    const gravityY = override?.gravityY ?? world.settings.gravityY;
    const damping = override?.damping ?? world.settings.damping;
    const gravityStep = gravityY * dt * dt;
    const vx = (particle.position.x - particle.previous.x) * damping;
    const vy = (particle.position.y - particle.previous.y) * damping;
    particle.previous.x = particle.position.x;
    particle.previous.y = particle.position.y;
    particle.position.x += vx + windXStep;
    particle.position.y += vy + gravityStep + windYStep;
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

/**
 * Advance the world by exactly one fixed tick, running the constraint pass
 * `world.settings.constraintIterations` times in each substep.
 */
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
