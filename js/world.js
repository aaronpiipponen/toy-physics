// The DOM free fixed step world, its step loop and scenario serialization.
import { createRng } from "./rng.js";
import { solveClothConstraints } from "./cloth.js";
import { stepRigidBodies, wakeBody, recomputeBodyMass, MATERIALS } from "./bodies.js";
import { buildPreset, DEFAULT_PRESET } from "./scenarios.js";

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

/** Return the format version written by `serializeWorld` and required by `deserializeWorld`. */
export const SERIALIZATION_VERSION = 1;

/**
 * Create a world and populate it with the named preset built from the seed (the opening scene by
 * default). `nextId` hands every particle and body a unique integer id in build order. `grab` is
 * null or `{ target, point }`, where the target is the grabbed particle or body object; it is
 * transient input state, never part of a saved scenario, and a load or reset clears it.
 * `recordedEvents` holds the input events applied so far, as `js/events.js` describes. `paused`
 * records whether the run is paused.
 */
export function createWorld(seed, width, height, preset = DEFAULT_PRESET) {
  if (!Number.isFinite(seed)) throw new Error("world seed must be a finite number");
  if (!(width > 0) || !(height > 0)) throw new Error("world width and height must be positive");
  const world = {
    seed,
    rng: createRng(seed),
    tick: 0,
    width,
    height,
    nextId: 0,
    grab: null,
    recordedEvents: [],
    paused: false,
    settings: {
      gravityY: 900,
      damping: 0.99,
      constraintIterations: 3,
      windX: 0,
      windY: 0,
      kindGravity: {},
      kindDamping: {},
    },
    particles: [],
    constraints: [],
    bodies: [],
  };
  buildPreset(world, preset);
  return world;
}

/** Populate a world with the opening scene preset using only the world seed. */
export function createOpeningState(world) {
  return buildPreset(world, "opening");
}

/** Return the gravity acceleration in px/s^2 for a particle kind, honoring a per-kind override. */
export function gravityForKind(settings, kind) {
  const override = settings.kindGravity[kind];
  return override === undefined ? settings.gravityY : override;
}

/** Return the per-step damping factor for a particle kind, honoring a per-kind override. */
export function dampingForKind(settings, kind) {
  const override = settings.kindDamping[kind];
  return override === undefined ? settings.damping : override;
}

/** Integrate verlet particles for one substep with gravity, wind and damping. */
function integrateParticles(world, dt) {
  const { settings } = world;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const gravity = gravityForKind(settings, particle.kind);
    const damping = dampingForKind(settings, particle.kind);
    const vx = (particle.position.x - particle.previous.x) * damping;
    const vy = (particle.position.y - particle.previous.y) * damping;
    particle.previous.x = particle.position.x;
    particle.previous.y = particle.position.y;
    particle.position.x += vx + settings.windX * dt * dt;
    particle.position.y += vy + (gravity + settings.windY) * dt * dt;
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

/** Advance the world by exactly one fixed tick. */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    integrateParticles(world, dt);
    pullGrab(world);
    stepRigidBodies(world, dt);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
  }
  world.tick += 1;
}

function clonePoint(point) {
  return { x: point.x, y: point.y };
}

function cloneSettings(settings) {
  return {
    gravityY: settings.gravityY,
    damping: settings.damping,
    constraintIterations: settings.constraintIterations,
    windX: settings.windX,
    windY: settings.windY,
    kindGravity: { ...settings.kindGravity },
    kindDamping: { ...settings.kindDamping },
  };
}

/**
 * Return a plain JSON-safe scenario snapshot of the world. It carries the format version, seed,
 * tick, nextId, bounds, settings, paused state, particles, constraints with endpoint ids and rest
 * lengths, and bodies. It never carries `world.grab` or `world.recordedEvents`.
 */
export function serializeWorld(world) {
  return {
    version: SERIALIZATION_VERSION,
    seed: world.seed,
    tick: world.tick,
    nextId: world.nextId,
    width: world.width,
    height: world.height,
    paused: world.paused === true,
    settings: cloneSettings(world.settings),
    particles: world.particles.map((particle) => ({
      id: particle.id,
      kind: particle.kind,
      position: clonePoint(particle.position),
      previous: clonePoint(particle.previous),
      pinned: particle.pinned === true,
    })),
    constraints: world.constraints.map((constraint) => ({
      a: constraint.a.id,
      b: constraint.b.id,
      rest: constraint.rest,
      stretchLimit: constraint.stretchLimit,
    })),
    bodies: world.bodies.map((body) => ({
      id: body.id,
      kind: body.kind,
      position: clonePoint(body.position),
      velocity: clonePoint(body.velocity),
      angle: body.angle,
      angularVelocity: body.angularVelocity,
      radius: body.radius,
      vertices: body.kind === "polygon" ? body.vertices.map(clonePoint) : undefined,
      density: body.density,
      material: body.material,
      sleeping: body.sleeping === true,
      sleepTicks: body.sleepTicks ?? 0,
    })),
  };
}

function fail(message) {
  throw new Error(`invalid scenario: ${message}`);
}

function requireFinite(value, label) {
  if (!Number.isFinite(value)) fail(`${label} must be a finite number`);
  return value;
}

function requireString(value, label) {
  if (typeof value !== "string" || value.length === 0) fail(`${label} must be a non-empty string`);
  return value;
}

function requirePoint(value, label) {
  if (value === null || typeof value !== "object") fail(`${label} must be a point`);
  return { x: requireFinite(value.x, `${label}.x`), y: requireFinite(value.y, `${label}.y`) };
}

function validateSettings(settings) {
  if (settings === null || typeof settings !== "object") fail("settings must be an object");
  const clone = {
    gravityY: requireFinite(settings.gravityY, "settings.gravityY"),
    damping: requireFinite(settings.damping, "settings.damping"),
    constraintIterations: requireFinite(settings.constraintIterations, "settings.constraintIterations"),
    windX: requireFinite(settings.windX, "settings.windX"),
    windY: requireFinite(settings.windY, "settings.windY"),
    kindGravity: {},
    kindDamping: {},
  };
  if (!Number.isInteger(clone.constraintIterations) || clone.constraintIterations < 1) {
    fail("settings.constraintIterations must be a positive integer");
  }
  for (const key of ["kindGravity", "kindDamping"]) {
    const map = settings[key];
    if (map === null || typeof map !== "object" || Array.isArray(map)) fail(`settings.${key} must be an object`);
    for (const [kind, value] of Object.entries(map)) {
      clone[key][kind] = requireFinite(value, `settings.${key}.${kind}`);
    }
  }
  return clone;
}

/**
 * Rebuild a world from data produced by `serializeWorld`, or throw a loud error on a bad shape or
 * unsupported version. The returned world has `grab` null and `recordedEvents` empty.
 */
export function deserializeWorld(data) {
  if (data === null || typeof data !== "object" || Array.isArray(data)) fail("data must be an object");
  if (data.version !== SERIALIZATION_VERSION) {
    fail(`unsupported version ${String(data.version)}; expected ${SERIALIZATION_VERSION}`);
  }
  const seed = requireFinite(data.seed, "seed");
  const tick = data.tick;
  const nextId = data.nextId;
  if (!Number.isInteger(tick) || tick < 0) fail("tick must be a non-negative integer");
  if (!Number.isInteger(nextId) || nextId < 0) fail("nextId must be a non-negative integer");
  const width = requireFinite(data.width, "width");
  const height = requireFinite(data.height, "height");
  if (!(width > 0) || !(height > 0)) fail("width and height must be positive");
  if (typeof data.paused !== "boolean") fail("paused must be a boolean");
  if (!Array.isArray(data.particles)) fail("particles must be an array");
  if (!Array.isArray(data.constraints)) fail("constraints must be an array");
  if (!Array.isArray(data.bodies)) fail("bodies must be an array");

  const ids = new Set();
  const claimId = (id, label) => {
    if (!Number.isInteger(id) || id < 0) fail(`${label} id must be a non-negative integer`);
    if (ids.has(id)) fail(`duplicate id ${id}`);
    if (id >= nextId) fail(`${label} id ${id} is not below nextId ${nextId}`);
    ids.add(id);
  };

  const particles = data.particles.map((particle, index) => {
    if (particle === null || typeof particle !== "object") fail(`particles[${index}] must be an object`);
    claimId(particle.id, `particle ${index}`);
    if (typeof particle.pinned !== "boolean") fail(`particles[${index}].pinned must be a boolean`);
    return {
      id: particle.id,
      kind: requireString(particle.kind, `particles[${index}].kind`),
      position: requirePoint(particle.position, `particles[${index}].position`),
      previous: requirePoint(particle.previous, `particles[${index}].previous`),
      pinned: particle.pinned,
    };
  });

  const byParticleId = new Map(particles.map((particle) => [particle.id, particle]));
  const constraints = data.constraints.map((constraint, index) => {
    if (constraint === null || typeof constraint !== "object") fail(`constraints[${index}] must be an object`);
    const a = byParticleId.get(constraint.a);
    const b = byParticleId.get(constraint.b);
    if (a === undefined) fail(`constraints[${index}].a references missing particle ${constraint.a}`);
    if (b === undefined) fail(`constraints[${index}].b references missing particle ${constraint.b}`);
    const rest = requireFinite(constraint.rest, `constraints[${index}].rest`);
    if (!(rest > 0)) fail(`constraints[${index}].rest must be positive`);
    const stretchLimit = requireFinite(constraint.stretchLimit, `constraints[${index}].stretchLimit`);
    if (!(stretchLimit > 1)) fail(`constraints[${index}].stretchLimit must exceed 1`);
    return { a, b, rest, stretchLimit };
  });

  const bodies = data.bodies.map((body, index) => {
    if (body === null || typeof body !== "object") fail(`bodies[${index}] must be an object`);
    claimId(body.id, `body ${index}`);
    if (body.kind !== "circle" && body.kind !== "polygon") fail(`bodies[${index}].kind is unsupported`);
    const material = requireString(body.material, `bodies[${index}].material`);
    if (!(material in MATERIALS)) fail(`bodies[${index}].material is unknown`);
    const radius = requireFinite(body.radius, `bodies[${index}].radius`);
    if (!(radius > 0)) fail(`bodies[${index}].radius must be positive`);
    const density = requireFinite(body.density, `bodies[${index}].density`);
    if (!(density > 0)) fail(`bodies[${index}].density must be positive`);
    if (typeof body.sleeping !== "boolean") fail(`bodies[${index}].sleeping must be a boolean`);
    const sleepTicks = requireFinite(body.sleepTicks, `bodies[${index}].sleepTicks`);
    if (sleepTicks < 0) fail(`bodies[${index}].sleepTicks must be non-negative`);
    const rebuilt = {
      id: body.id,
      kind: body.kind,
      position: requirePoint(body.position, `bodies[${index}].position`),
      velocity: requirePoint(body.velocity, `bodies[${index}].velocity`),
      angle: requireFinite(body.angle, `bodies[${index}].angle`),
      angularVelocity: requireFinite(body.angularVelocity, `bodies[${index}].angularVelocity`),
      radius,
      density,
      material,
      sleeping: body.sleeping,
      sleepTicks,
    };
    if (body.kind === "polygon") {
      if (!Array.isArray(body.vertices) || body.vertices.length < 3) {
        fail(`bodies[${index}].vertices must hold at least three points`);
      }
      rebuilt.vertices = body.vertices.map((vertex, vertexIndex) =>
        requirePoint(vertex, `bodies[${index}].vertices[${vertexIndex}]`),
      );
    }
    recomputeBodyMass(rebuilt);
    return rebuilt;
  });

  return {
    seed,
    rng: createRng(seed),
    tick,
    width,
    height,
    nextId,
    grab: null,
    recordedEvents: [],
    paused: data.paused,
    settings: validateSettings(data.settings),
    particles,
    constraints,
    bodies,
  };
}
