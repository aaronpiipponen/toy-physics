// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, solveClothConstraints, unpinParticle } from "./cloth.js";
import { MATERIALS, makeFallingCircle, stepFallingBodies, wakeBody } from "./bodies.js";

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
  check(isPlainObject(data.settings), "settings must be an object");
  for (const field of ["gravityY", "damping", "constraintIterations"]) {
    check(isFiniteNumber(data.settings[field]), `settings ${field} must be a finite number`);
  }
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
  };
}

/** Populate a world with the opening cloth patch anchored at its top-left particle and three falling circles. */
export function createOpeningState(world) {
  const patch = makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
  for (const particle of patch.slice(1, 10)) unpinParticle(world, particle);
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
