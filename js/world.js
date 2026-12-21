// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, makeRope, makeSoftBody, pinParticle, solveClothConstraints } from "./cloth.js";
import {
  bodyBounds,
  MATERIALS,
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

/** The scenario format version accepted by `deserializeWorld`. */
export const SCENARIO_VERSION = 2;

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function check(condition, message) {
  if (!condition) throw new Error(`bad scenario shape: ${message}`);
}

function validatePoint(value, label) {
  check(isPlainObject(value), `${label} must be an object`);
  check(isFiniteNumber(value.x) && isFiniteNumber(value.y), `${label} must hold finite numbers x and y`);
}

function validateParticle(particle, index) {
  const label = `particle ${index}`;
  check(isPlainObject(particle), `${label} must be an object`);
  check(isFiniteNumber(particle.id), `${label} must hold a finite number id`);
  validatePoint(particle.position, `${label} position`);
  validatePoint(particle.previous, `${label} previous`);
  check(typeof particle.pinned === "boolean", `${label} pinned must be a boolean`);
}

function validateBody(body, index) {
  const label = `body ${index}`;
  check(isPlainObject(body), `${label} must be an object`);
  check(isFiniteNumber(body.id), `${label} must hold a finite number id`);
  validatePoint(body.position, `${label} position`);
  validatePoint(body.velocity, `${label} velocity`);
  check(isFiniteNumber(body.radius), `${label} radius must be a finite number`);
  check(isFiniteNumber(body.density), `${label} density must be a finite number`);
  check(typeof body.sleeping === "boolean", `${label} sleeping must be a boolean`);
  check(body.kind === "circle", `${label} kind must be circle`);
  check(typeof body.material === "string" && Object.hasOwn(MATERIALS, body.material), `${label} unknown material`);
}

function validateSettings(settings) {
  check(isPlainObject(settings), "settings must be an object");
  for (const field of ["gravityY", "damping", "constraintIterations", "stretchLimit"]) {
    check(isFiniteNumber(settings[field]), `settings ${field} must be a finite number`);
  }
  check(isPlainObject(settings.wind), "settings wind must be an object");
  validatePoint(settings.wind, "settings wind");
  check(isPlainObject(settings.kinds), "settings kinds must be an object");
  for (const [kind, overrides] of Object.entries(settings.kinds)) {
    check(isPlainObject(overrides), `settings kinds ${kind} must be an object`);
    for (const field of ["gravityY", "damping"]) {
      if (overrides[field] !== undefined) {
        check(isFiniteNumber(overrides[field]), `settings kinds ${kind} ${field} must be a finite number`);
      }
    }
  }
}

/**
 * Return a JSON-safe copy of a world's saved scenario fields. Every plain field of each particle,
 * constraint and body carries over, with a constraint's endpoints written as particle ids. `grab`
 * and `recordedEvents` are not part of a saved scenario.
 */
export function serializeWorld(world) {
  const constraints = world.constraints.map((constraint) => {
    const { a, b, ...others } = structuredClone(constraint);
    return { a: a.id, b: b.id, ...others };
  });
  return {
    version: SCENARIO_VERSION,
    seed: world.seed,
    tick: world.tick,
    nextId: world.nextId,
    width: world.width,
    height: world.height,
    settings: structuredClone(world.settings),
    particles: structuredClone(world.particles),
    constraints,
    bodies: structuredClone(world.bodies),
  };
}

/**
 * Validate a saved scenario and return the world it describes with no opening state, no grab and
 * no recorded events. Throws an Error naming the first invalid value or an unknown version or
 * particle id endpoint. Extra plain fields are copied without validation and unknown keys are
 * ignored.
 */
export function deserializeWorld(data) {
  check(isPlainObject(data), "scenario must be an object");
  if (data.version !== SCENARIO_VERSION) {
    throw new Error(`unsupported scenario version: ${data.version}`);
  }
  for (const field of ["seed", "tick", "width", "height"]) {
    check(isFiniteNumber(data[field]), `${field} must be a finite number`);
  }
  check(Number.isInteger(data.nextId), "nextId must be a finite integer");
  validateSettings(data.settings);
  check(Array.isArray(data.particles), "particles must be an array");
  check(Array.isArray(data.constraints), "constraints must be an array");
  check(Array.isArray(data.bodies), "bodies must be an array");
  data.particles.forEach(validateParticle);
  data.bodies.forEach(validateBody);
  for (const item of [...data.particles, ...data.bodies]) {
    check(data.nextId > item.id, `nextId must be greater than id ${item.id}`);
  }
  const particles = structuredClone(data.particles);
  const byId = new Map(particles.map((particle) => [particle.id, particle]));
  const constraints = data.constraints.map((constraint, index) => {
    check(isPlainObject(constraint), `constraint ${index} must be an object`);
    check(isFiniteNumber(constraint.rest), `constraint ${index} rest must be a finite number`);
    check(isFiniteNumber(constraint.a) && isFiniteNumber(constraint.b), `constraint ${index} endpoints must be numbers`);
    const { a: aId, b: bId, ...others } = structuredClone(constraint);
    const a = byId.get(aId);
    if (a === undefined) throw new Error(`no particle with id ${aId}`);
    const b = byId.get(bId);
    if (b === undefined) throw new Error(`no particle with id ${bId}`);
    return { a, b, ...others };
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
    settings: structuredClone(data.settings),
    particles,
    constraints,
    bodies: structuredClone(data.bodies),
    contacts: [],
  };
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
 * Set the world bounds, clamp every particle inside them, and clamp every body inside them using
 * its world-space bounds. Pinned particles are included, and a moved particle keeps zero velocity.
 * A body beyond an edge is placed on that edge and its velocity along that axis is reversed to
 * point back inside. A body already inside the bounds keeps its position and velocity.
 */
export function resizeWorld(world, width, height) {
  world.width = width;
  world.height = height;
  for (const particle of world.particles) {
    const x = Math.min(Math.max(particle.position.x, 0), width);
    const y = Math.min(Math.max(particle.position.y, 0), height);
    if (x !== particle.position.x || y !== particle.position.y) {
      particle.position.x = x;
      particle.position.y = y;
      particle.previous.x = x;
      particle.previous.y = y;
    }
  }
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

/** Clamp bodies inside the world walls and floor. */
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
