// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, makeSoftBody, makeRope, pinParticle, solveClothConstraints } from "./cloth.js";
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
 * as `js/events.js` describes. `settings.kinds` maps a particle kind to optional
 * `{ gravityY, damping }` overrides that replace the world values for that kind. `settings.wind`
 * sets the wind acceleration applied to every unpinned particle: `direction` is an angle in
 * radians from +x in screen coordinates, so 0 blows right and `Math.PI / 2` blows down, and
 * `strength` is the acceleration in px/s². `settings.stretchLimit` is the factor of a constraint's
 * rest length past which the constraint breaks during the constraint solve. The default is 1.5.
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
      wind: { direction: 0, strength: 60 },
      stretchLimit: 1.5,
    },
    particles: [],
    constraints: [],
    bodies: [],
  };
  createOpeningState(world);
  return world;
}

/** Populate a world with the seeded opening cloth patches, soft body, rope and falling circles. */
export function createOpeningState(world) {
  makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
  makeClothPatch(world, { x: 120, y: 260 }, 8, 6, 28);
  const soft = makeSoftBody(world, { x: 700 + world.rng.next() * 40, y: 120 + world.rng.next() * 40 }, 34, 8);
  pinParticle(world, soft.reduce((top, particle) => (particle.position.y < top.position.y ? particle : top)));
  makeRope(world, { x: 560 + world.rng.next() * 40, y: 70 + world.rng.next() * 20 }, 8, 20, true, false);
  makeFallingCircle(world, { x: 200, y: 80 }, 18);
  makeFallingCircle(world, { x: 320, y: 40 }, 14);
  makeFallingCircle(world, { x: 420, y: 120 }, 22);
  return world;
}

/**
 * Integrate verlet particles for one substep with gravity, damping and the wind acceleration from
 * `settings.wind`. A particle takes the gravity and damping overrides in
 * `settings.kinds[particle.kind]` when present, else the world values.
 */
function integrateParticles(world, dt) {
  const windX = Math.cos(world.settings.wind.direction) * world.settings.wind.strength * dt * dt;
  const windY = Math.sin(world.settings.wind.direction) * world.settings.wind.strength * dt * dt;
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

/**
 * Advance the world by exactly one fixed tick. Each substep runs particle integration, pulls the
 * grab, steps falling bodies, solves the world's distance constraints `settings.constraintIterations`
 * times and clamps particles and bodies to the walls.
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
