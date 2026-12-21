// The DOM free fixed step world, its step loop and scenario serialization.
import { createRng } from "./rng.js";
import { makeClothPatch, makeRope, makeSoftBodyLoop, solveClothConstraints } from "./cloth.js";
import { makeFallingCircle, stepRigidBodies, wakeBody, bodyOutline, outlineBounds } from "./bodies.js";
import { rebuildSpatialHash } from "./spatialHash.js";
import { detectContacts } from "./narrowphase.js";
import { solveContacts } from "./solver.js";

const SCENARIO_VERSION = 1;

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
 * as `js/events.js` describes. `candidatePairs` holds the body pairs the spatial hash reports and
 * `contacts` holds the SAT contacts detected in the last substep. `settings.kinds` maps a particle
 * kind to optional `gravityY` and `damping` values that replace the world values for particles of
 * that kind. `settings.wind` is the wind acceleration in pixels per second squared at full strength,
 * applied along its direction to every unpinned particle. `settings.windGust` is the fraction from 0
 * to 1 of the wind strength that falls away at the low point of a cycle. `settings.windPeriod` is the
 * cycle duration in seconds and is positive. `settings.stretchLimit` is the extension in pixels
 * beyond a constraint's rest length at which the constraint breaks. The opening scene holds two
 * cloth patches, three falling circles, a pinned soft-body loop and a rope.
 */
export function createWorld(seed, width, height) {
  return createOpeningState(createBaseWorld(seed, width, height));
}

/** Return an empty world with a fresh seeded generator, default settings, null grab, empty recorded events and empty transient contact lists. */
function createBaseWorld(seed, width, height) {
  return {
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
    contacts: [],
    candidatePairs: [],
  };
}

/** Return a fresh JSON round-trip copy of a plain value. */
function clonePlain(value) {
  return JSON.parse(JSON.stringify(value));
}

/** Return whether value is a plain non-null, non-array object. */
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Return whether value is a finite number. */
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

/** Throw a validation error naming the offending scenario field. */
function fail(message) {
  throw new Error(`invalid scenario: ${message}`);
}

/** Throw when value is not an object carrying finite x and y numbers. */
function requirePoint(value, field) {
  if (!isPlainObject(value) || !isFiniteNumber(value.x) || !isFiniteNumber(value.y)) {
    fail(`${field} must have finite x and y numbers`);
  }
}

/**
 * Return the saved record for a world. The record carries the format version, seed, tick,
 * `nextId`, copied settings, copied particles and bodies, and constraints whose two endpoints are
 * written as particle ids, so every plain field added to a particle, constraint or body saves with
 * the world. It leaves out `rng`, `grab`, `recordedEvents` and the viewport dimensions.
 */
export function serializeWorld(world) {
  return {
    version: SCENARIO_VERSION,
    seed: world.seed,
    tick: world.tick,
    nextId: world.nextId,
    settings: clonePlain(world.settings),
    particles: world.particles.map((particle) => clonePlain(particle)),
    constraints: world.constraints.map((constraint) =>
      clonePlain({ ...constraint, a: constraint.a.id, b: constraint.b.id }),
    ),
    bodies: world.bodies.map((body) => clonePlain(body)),
  };
}

/**
 * Rebuild a world from a saved record at the given viewport width and height. Throws an `Error`
 * before building anything when the record is not an object of version 1, when seed, tick,
 * `nextId`, settings values or entity fields are missing or wrong-typed, when any two particles or
 * bodies share an id, or when a constraint endpoint names no particle in the record. The rebuilt
 * world resolves each constraint's endpoint ids to particle objects in the new particle array, gets
 * a fresh generator from the seed, and keeps `grab` null and `recordedEvents` empty.
 */
export function deserializeWorld(data, width, height) {
  if (!isPlainObject(data)) fail("record must be an object");
  if (data.version !== SCENARIO_VERSION) fail("version must be 1");
  for (const field of ["seed", "tick", "nextId"]) {
    if (!isFiniteNumber(data[field])) fail(`${field} must be a finite number`);
  }
  if (!isPlainObject(data.settings)) fail("settings must be an object");
  for (const key of ["gravityY", "damping", "constraintIterations"]) {
    if (!isFiniteNumber(data.settings[key])) fail(`settings.${key} must be a finite number`);
  }
  for (const field of ["particles", "constraints", "bodies"]) {
    if (!Array.isArray(data[field])) fail(`${field} must be an array`);
  }
  for (const particle of data.particles) {
    if (!isPlainObject(particle) || !isFiniteNumber(particle.id)) fail("particle must have a finite id");
    requirePoint(particle.position, "particle.position");
    requirePoint(particle.previous, "particle.previous");
    if (typeof particle.pinned !== "boolean") fail("particle.pinned must be a boolean");
  }
  for (const body of data.bodies) {
    if (!isPlainObject(body) || !isFiniteNumber(body.id)) fail("body must have a finite id");
    requirePoint(body.position, "body.position");
    requirePoint(body.velocity, "body.velocity");
    if (body.kind === "circle") {
      if (!isFiniteNumber(body.radius)) fail("body.radius must be a finite number");
    } else if (body.kind === "polygon") {
      if (!Array.isArray(body.vertices) || body.vertices.length < 3) {
        fail("body.vertices must hold at least three points");
      }
      for (const vertex of body.vertices) requirePoint(vertex, "body.vertices");
    } else {
      fail("body.kind must be circle or polygon");
    }
  }
  const entityIds = new Set();
  for (const entity of [...data.particles, ...data.bodies]) {
    if (entityIds.has(entity.id)) fail("particle and body ids must be unique");
    entityIds.add(entity.id);
  }
  const particleIds = new Set(data.particles.map((particle) => particle.id));
  for (const constraint of data.constraints) {
    if (!isPlainObject(constraint) || !isFiniteNumber(constraint.rest)) {
      fail("constraint must have a finite rest length");
    }
    if (!particleIds.has(constraint.a) || !particleIds.has(constraint.b)) {
      fail("constraint endpoint names no particle");
    }
  }
  const world = createBaseWorld(data.seed, width, height);
  world.tick = data.tick;
  world.nextId = data.nextId;
  world.settings = clonePlain(data.settings);
  world.particles = data.particles.map((particle) => clonePlain(particle));
  world.bodies = data.bodies.map((body) => clonePlain(body));
  const particlesById = new Map(world.particles.map((particle) => [particle.id, particle]));
  world.constraints = data.constraints.map((constraint) => {
    const copy = clonePlain(constraint);
    copy.a = particlesById.get(copy.a);
    copy.b = particlesById.get(copy.b);
    return copy;
  });
  return world;
}

/**
 * Populate a world with two fixed-position cloth patches, three falling circles at fixed fractions
 * of the world width and height (medium, small and large from left to right at width fractions 0.18,
 * 0.32 and 0.44, all at height fraction 0.78), and a seeded soft-body loop and rope.
 */
export function createOpeningState(world) {
  makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
  makeClothPatch(world, { x: 120, y: 260 }, 10, 6, 28);
  makeFallingCircle(world, { x: world.width * 0.18, y: world.height * 0.78 }, 18);
  makeFallingCircle(world, { x: world.width * 0.32, y: world.height * 0.78 }, 14);
  makeFallingCircle(world, { x: world.width * 0.44, y: world.height * 0.78 }, 22);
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

/** Clamp bodies inside the world walls and floor by their outline bounds without changing velocity. */
function collideBodies(world) {
  for (const body of world.bodies) {
    const bounds = outlineBounds(bodyOutline(body));
    if (bounds.minX < 0) {
      body.position.x -= bounds.minX;
    } else if (bounds.maxX > world.width) {
      body.position.x -= bounds.maxX - world.width;
    }
    if (bounds.minY < 0) {
      body.position.y -= bounds.minY;
    } else if (bounds.maxY > world.height) {
      body.position.y -= bounds.maxY - world.height;
    }
  }
}

/**
 * Resize the world to the given width and height and translate each body's position so its
 * outline bounds lie inside `[0, width] × [0, height]`. A body crossing the origin shifts right or
 * down by the negative bound, otherwise a body crossing the far edge shifts left or up by the
 * overshoot. Only `width`, `height` and each body's `position` are written.
 */
export function resizeWorld(world, width, height) {
  world.width = width;
  world.height = height;
  for (const body of world.bodies) {
    const bounds = outlineBounds(bodyOutline(body));
    if (bounds.minX < 0) body.position.x -= bounds.minX;
    else if (bounds.maxX > width) body.position.x -= bounds.maxX - width;
    if (bounds.minY < 0) body.position.y -= bounds.minY;
    else if (bounds.maxY > height) body.position.y -= bounds.maxY - height;
  }
}

/**
 * Advance the world by exactly one fixed tick, running the cloth constraint pass
 * `world.settings.constraintIterations` times in each substep. Each substep detects and solves
 * body contacts after the body step and before the cloth constraint pass.
 */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    integrateParticles(world, dt);
    pullGrab(world);
    stepRigidBodies(world, dt);
    rebuildSpatialHash(world);
    detectContacts(world);
    solveContacts(world);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
}
