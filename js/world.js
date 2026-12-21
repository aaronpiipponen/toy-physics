// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, makeRope, makeSoftBody, pinParticle, solveClothConstraints } from "./cloth.js";
import {
  bodyBounds,
  makeFallingCircle,
  stepRigidBodies,
  updateBodySleep,
  wakeBody,
} from "./bodies.js";
import { findCandidatePairs } from "./hash.js";
import { satContact } from "./sat.js";
import { solveContacts } from "./solver.js";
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
 * as `js/events.js` describes. `settings.kinds` maps a particle kind to optional `gravityY` and
 * `damping` overrides that replace the world values for that kind. `settings.damping` is the
 * per-substep velocity multiplier. `settings.wind` is a wind acceleration `{ x, y }` in world units
 * per second squared applied to unpinned particles. `settings.stretchLimit` is the excess length in
 * world units beyond a constraint's rest length above which the constraint pass removes the
 * constraint. `contacts` holds the narrowphase contacts of the last substep.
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
    settings: { gravityY: 900, damping: 0.9999, constraintIterations: 3, kinds: {}, wind: { x: 300, y: 0 }, stretchLimit: 24 },
    particles: [],
    constraints: [],
    bodies: [],
    contacts: [],
  };
  createOpeningState(world);
  return world;
}

/** Populate a world with the seeded opening cloth patches, falling circles, soft body and rope. */
export function createOpeningState(world) {
  const spacing = Math.min(28, world.width / 26);
  const leftX = Math.max(spacing, world.width * 0.1);
  makeClothPatch(world, { x: leftX, y: world.height * 0.11 }, 10, 6, spacing);
  makeClothPatch(world, { x: world.width * 0.5, y: world.height * 0.36 }, 10, 6, spacing);
  const firstCircle = makeFallingCircle(world, { x: world.width * 0.208, y: world.height * 0.148 }, 18);
  firstCircle.velocity.x = 60;
  const secondCircle = makeFallingCircle(world, { x: world.width * 0.333, y: world.height * 0.074 }, 14);
  secondCircle.velocity.x = -75;
  const thirdCircle = makeFallingCircle(world, { x: world.width * 0.438, y: world.height * 0.222 }, 22);
  thirdCircle.velocity.x = 90;
  const softCenter = {
    x: world.width * 0.25 + world.rng.next() * 40,
    y: world.height * 0.84 + world.rng.next() * 10,
  };
  const softBody = makeSoftBody(world, softCenter, 16, 8);
  pinParticle(world, softBody[0]);
  const ropeOrigin = {
    x: Math.max(20, world.width * 0.05) + world.rng.next() * 30,
    y: world.height * 0.78 + world.rng.next() * 10,
  };
  makeRope(world, ropeOrigin, 6, 10, true, false);
  return world;
}

/**
 * Set the world bounds and clamp every body inside them using its world-space bounds. A body beyond
 * an edge is placed on that edge and its velocity along that axis is reversed to point back inside.
 * A body already inside the bounds keeps its position and velocity.
 */
export function resizeWorld(world, width, height) {
  world.width = width;
  world.height = height;
  for (const body of world.bodies) {
    const bounds = bodyBounds(body);
    if (bounds.minX < 0) {
      body.position.x -= bounds.minX;
      body.velocity.x = Math.abs(body.velocity.x);
    } else if (bounds.maxX > width) {
      body.position.x -= bounds.maxX - width;
      body.velocity.x = -Math.abs(body.velocity.x);
    }
    if (bounds.minY < 0) {
      body.position.y -= bounds.minY;
      body.velocity.y = Math.abs(body.velocity.y);
    } else if (bounds.maxY > height) {
      body.position.y -= bounds.maxY - height;
      body.velocity.y = -Math.abs(body.velocity.y);
    }
  }
}

/**
 * Integrate verlet particles for one substep with gravity, damping and wind, using a kind's
 * overrides from `settings.kinds` where present.
 */
function integrateParticles(world, dt) {
  const windX = world.settings.wind.x * dt * dt;
  const windY = world.settings.wind.y * dt * dt;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const overrides = world.settings.kinds[particle.kind];
    const gravityY = overrides?.gravityY ?? world.settings.gravityY;
    const damping = overrides?.damping ?? world.settings.damping;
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

/** Clamp bodies inside the world walls and above the floor. */
function collideBodies(world) {
  for (const body of world.bodies) {
    const bounds = bodyBounds(body);
    if (bounds.minX < 0) {
      body.position.x -= bounds.minX;
      body.velocity.x = Math.abs(body.velocity.x);
    } else if (bounds.maxX > world.width) {
      body.position.x -= bounds.maxX - world.width;
      body.velocity.x = -Math.abs(body.velocity.x);
    }
    if (bounds.maxY > world.height) {
      body.position.y -= bounds.maxY - world.height;
    }
  }
}

/** Detect narrowphase contacts for the candidate pairs of the world's bodies and store them. */
function detectBodyContacts(world) {
  world.contacts = [];
  for (const pair of findCandidatePairs(world.bodies)) {
    const contact = satContact(pair.a, pair.b);
    if (contact !== null) world.contacts.push(contact);
  }
}

/**
 * Advance the world by exactly one fixed tick. Each substep solves cloth constraints
 * `world.settings.constraintIterations` times.
 */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    integrateParticles(world, dt);
    pullGrab(world);
    stepRigidBodies(world, dt);
    detectBodyContacts(world);
    solveContacts(world);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
    updateBodySleep(world, dt);
  }
  recordTrails(world);
  world.tick += 1;
}
