// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, makeRope, makeSoftBody, solveClothConstraints } from "./cloth.js";
import { bodyOutline, makeFallingCircle, stepRigidBodies, wakeBody } from "./bodies.js";
import { findContacts } from "./narrowphase.js";
import { resolveContacts } from "./solver.js";

/** The fixed duration in seconds of one simulation tick. */
export const FIXED_DT = 1 / 120;

/** The number of substeps in one fixed tick. */
export const SUBSTEPS = 2;

/** The fixed seed of the opening scene. */
export const SEED = 1234;

/** Return the share of the remaining gap a grab closes in one substep, from 0 to 1. */
export const GRAB_EASE = 0.25;

/** Return the rate in 1/s at which a grabbed body's target velocity closes its gap to the pointer. */
export const GRAB_PULL_RATE = 12;

/** Return the number of recent positions a trail holds for each particle and body. */
export const TRAIL_LENGTH = 120;

/** Return the height in CSS pixels reserved below the world floor in the view. */
export const VIEW_FLOOR_MARGIN = 48;

/** Return the world height for a view height, leaving the view floor margin below the floor. */
export function worldHeightForView(viewHeight) {
  return Math.max(1, viewHeight - VIEW_FLOOR_MARGIN);
}

/** Return the scenario format version written by serializeWorld. */
export const SCENARIO_VERSION = 1;

/** Copy one body into plain data, with polygon vertices for a polygon body. */
function serializeBody(body) {
  const data = {
    kind: body.kind,
    id: body.id,
    position: { x: body.position.x, y: body.position.y },
    velocity: { x: body.velocity.x, y: body.velocity.y },
    angle: body.angle,
    angularVelocity: body.angularVelocity,
    density: body.density,
    material: body.material,
    sleeping: body.sleeping,
    sleepTimer: body.sleepTimer,
    mass: body.mass,
    inertia: body.inertia,
    boundingRadius: body.boundingRadius,
  };
  if (body.kind === "polygon") {
    data.vertices = body.vertices.map((vertex) => ({ x: vertex.x, y: vertex.y }));
  } else {
    data.radius = body.radius;
  }
  return data;
}

/** Copy a world into a plain object with constraint endpoints as particle indices. */
export function serializeWorld(world) {
  return {
    version: SCENARIO_VERSION,
    seed: world.seed,
    tick: world.tick,
    width: world.width,
    height: world.height,
    settings: structuredClone(world.settings),
    particles: world.particles.map((particle) => ({
      id: particle.id,
      kind: particle.kind,
      position: { x: particle.position.x, y: particle.position.y },
      previous: { x: particle.previous.x, y: particle.previous.y },
      pinned: particle.pinned,
    })),
    constraints: world.constraints.map((constraint) => {
      const a = world.particles.indexOf(constraint.a);
      const b = world.particles.indexOf(constraint.b);
      if (a === -1 || b === -1) throw new Error("constraint endpoint is not a world particle");
      return { a, b, rest: constraint.rest };
    }),
    bodies: world.bodies.map(serializeBody),
  };
}

/** Build a world from serialized data, throwing an error that names an offending field. */
export function deserializeWorld(data) {
  const fail = (field) => { throw new Error(`invalid scenario field: ${field}`); };
  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const isNumber = (value) => Number.isFinite(value);
  const isPoint = (value) => isObject(value) && isNumber(value.x) && isNumber(value.y);
  const isId = (value) => Number.isInteger(value) && value >= 0;
  if (!isObject(data)) fail("data");
  if (data.version !== SCENARIO_VERSION) throw new Error(`unsupported scenario version: ${data.version} (expected ${SCENARIO_VERSION})`);
  if (!isNumber(data.seed)) fail("seed");
  if (!isNumber(data.tick) || !Number.isInteger(data.tick) || data.tick < 0) fail("tick");
  if (!isNumber(data.width) || !Number.isInteger(data.width) || data.width < 0) fail("width");
  if (!isNumber(data.height) || !Number.isInteger(data.height) || data.height < 0) fail("height");
  if (!isObject(data.settings)) fail("settings");
  if (!isNumber(data.settings.gravityY)) fail("settings.gravityY");
  if (!isNumber(data.settings.damping)) fail("settings.damping");
  if (!isNumber(data.settings.constraintIterations) || !Number.isInteger(data.settings.constraintIterations) || data.settings.constraintIterations < 0) fail("settings.constraintIterations");
  if (!isNumber(data.settings.stretchLimit)) fail("settings.stretchLimit");
  if (!isPoint(data.settings.wind)) fail("settings.wind");
  if (!isObject(data.settings.kinds)) fail("settings.kinds");
  for (const entry of Object.values(data.settings.kinds)) {
    if (!isObject(entry)) fail("settings.kinds");
    if (entry.gravityY !== undefined && !isNumber(entry.gravityY)) fail("settings.kinds.gravityY");
    if (entry.damping !== undefined && !isNumber(entry.damping)) fail("settings.kinds.damping");
  }
  if (!Array.isArray(data.particles)) fail("particles");
  if (!Array.isArray(data.constraints)) fail("constraints");
  if (!Array.isArray(data.bodies)) fail("bodies");
  for (const particle of data.particles) {
    if (!isObject(particle) || !isId(particle.id)) fail("particles.id");
    if (typeof particle.kind !== "string") fail("particles.kind");
    if (!isPoint(particle.position)) fail("particles.position");
    if (!isPoint(particle.previous)) fail("particles.previous");
    if (typeof particle.pinned !== "boolean") fail("particles.pinned");
  }
  for (const body of data.bodies) {
    if (!isObject(body) || (body.kind !== "circle" && body.kind !== "polygon")) fail("bodies.kind");
    if (!isId(body.id)) fail("bodies.id");
    if (!isPoint(body.position)) fail("bodies.position");
    if (!isPoint(body.velocity)) fail("bodies.velocity");
    if (!isNumber(body.angle)) fail("bodies.angle");
    if (!isNumber(body.angularVelocity)) fail("bodies.angularVelocity");
    if (!isNumber(body.density)) fail("bodies.density");
    if (typeof body.material !== "string") fail("bodies.material");
    if (typeof body.sleeping !== "boolean") fail("bodies.sleeping");
    if (!isNumber(body.sleepTimer)) fail("bodies.sleepTimer");
    if (!isNumber(body.mass)) fail("bodies.mass");
    if (!isNumber(body.inertia)) fail("bodies.inertia");
    if (!isNumber(body.boundingRadius)) fail("bodies.boundingRadius");
    if (body.kind === "circle") {
      if (!isNumber(body.radius) || body.radius <= 0) fail("bodies.radius");
    } else if (!Array.isArray(body.vertices) || body.vertices.length === 0 || body.vertices.some((vertex) => !isPoint(vertex))) {
      fail("bodies.vertices");
    }
  }
  for (const constraint of data.constraints) {
    if (!isObject(constraint)) fail("constraints");
    if (!Number.isInteger(constraint.a) || constraint.a < 0 || constraint.a >= data.particles.length) fail("constraints.a");
    if (!Number.isInteger(constraint.b) || constraint.b < 0 || constraint.b >= data.particles.length) fail("constraints.b");
    if (!isNumber(constraint.rest) || constraint.rest < 0) fail("constraints.rest");
  }
  const world = createWorld(data.seed, data.width, data.height);
  world.tick = data.tick;
  world.settings = structuredClone(data.settings);
  world.particles = data.particles.map((particle) => ({
    id: particle.id,
    kind: particle.kind,
    position: { x: particle.position.x, y: particle.position.y },
    previous: { x: particle.previous.x, y: particle.previous.y },
    pinned: particle.pinned,
  }));
  world.bodies = data.bodies.map((body) => {
    const restored = {
      kind: body.kind,
      id: body.id,
      position: { x: body.position.x, y: body.position.y },
      velocity: { x: body.velocity.x, y: body.velocity.y },
      angle: body.angle,
      angularVelocity: body.angularVelocity,
      density: body.density,
      material: body.material,
      sleeping: body.sleeping,
      sleepTimer: body.sleepTimer,
      mass: body.mass,
      inertia: body.inertia,
      boundingRadius: body.boundingRadius,
    };
    if (body.kind === "polygon") {
      restored.vertices = body.vertices.map((vertex) => ({ x: vertex.x, y: vertex.y }));
    } else {
      restored.radius = body.radius;
    }
    return restored;
  });
  world.constraints = data.constraints.map((constraint) => ({
    a: world.particles[constraint.a],
    b: world.particles[constraint.b],
    rest: constraint.rest,
  }));
  let maxId = -1;
  for (const item of [...world.particles, ...world.bodies]) {
    if (item.id > maxId) maxId = item.id;
  }
  world.nextId = maxId + 1;
  return world;
}

/**
 * Create a world and populate it with the seeded opening scene. `nextId` hands every particle and
 * body a unique integer id in build order. `grab` is null or `{ target, point }`, where the target
 * is the grabbed particle or body object and the point is the pointer position in world units.
 * The grab is transient input state, never part of a saved scenario, and a load or reset clears it.
 * `recordedEvents` holds the input events applied so far, as `js/events.js` describes. `trails`
 * maps each particle and body id to its recent positions, sampled each tick as transient state
 * like `grab`, and an erase removes the erased item entry. `contacts` holds the contacts from
 * the most recent substep.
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
    trails: new Map(),
    settings: { gravityY: 300, damping: 0.99, constraintIterations: 3, kinds: {}, wind: { x: 140, y: 0 }, stretchLimit: 1.5 },
    particles: [],
    constraints: [],
    bodies: [],
    contacts: [],
  };
  createOpeningState(world);
  return world;
}

/** Populate a world with the seeded opening cloth patches, soft body, rope and falling circles. */
export function createOpeningState(world) {
  makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
  makeClothPatch(world, { x: 480, y: 60 }, 10, 6, 28);
  const softX = 780 + world.rng.next() * 120;
  const softTopY = 56 + world.rng.next() * 16;
  makeSoftBody(world, { x: softX, y: softTopY + 40 }, 40, 8);
  makeRope(world, { x: 740 + world.rng.next() * 140, y: 40 }, 10, 24, true, false);
  makeFallingCircle(world, { x: 200, y: 80 }, 18);
  makeFallingCircle(world, { x: 320, y: 40 }, 14);
  makeFallingCircle(world, { x: 420, y: 120 }, 22);
  return world;
}

/** Return the gust multiplier for a simulation time in seconds. */
function gustFactor(seconds) {
  return 1 + 1.2 * Math.sin((2 * Math.PI * seconds) / 3.7) + 0.45 * Math.sin((2 * Math.PI * seconds) / 1.3 + 1.7);
}

/** Integrate verlet particles for one substep with gravity, damping and wind. A per-kind entry in settings.kinds overrides the world gravityY and damping for particles of that kind. Wind from settings.wind applies to every particle, and the x component carries the gust multiplier for the substep time. */
function integrateParticles(world, dt, substep) {
  const seconds = world.tick * FIXED_DT + substep * dt;
  const windStepX = world.settings.wind.x * gustFactor(seconds) * dt * dt;
  const windStepY = world.settings.wind.y * dt * dt;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const gravityY = world.settings.kinds[particle.kind]?.gravityY ?? world.settings.gravityY;
    const damping = world.settings.kinds[particle.kind]?.damping ?? world.settings.damping;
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

/** Clamp awake bodies inside the world walls and at the floor, by outline extents for polygons and by radius for circles. */
function collideBodies(world) {
  for (const body of world.bodies) {
    if (body.sleeping) continue;
    let left;
    let right;
    let floor;
    if (body.kind === "polygon") {
      const outline = bodyOutline(body);
      left = outline[0].x;
      right = outline[0].x;
      floor = outline[0].y;
      for (const point of outline) {
        if (point.x < left) left = point.x;
        if (point.x > right) right = point.x;
        if (point.y > floor) floor = point.y;
      }
    } else {
      left = body.position.x - body.radius;
      right = body.position.x + body.radius;
      floor = body.position.y + body.radius;
    }
    if (left < 0) {
      body.position.x -= left;
      body.velocity.x = Math.abs(body.velocity.x);
    } else if (right > world.width) {
      body.position.x -= right - world.width;
      body.velocity.x = -Math.abs(body.velocity.x);
    }
    if (floor > world.height) {
      body.position.y -= floor - world.height;
    }
  }
}

/** Clamp every body position inside the world extent, by outline extents for polygons and by radius for circles. */
export function clampBodiesInside(world) {
  for (const body of world.bodies) {
    let left;
    let right;
    let top;
    let bottom;
    if (body.kind === "polygon") {
      const outline = bodyOutline(body);
      left = Math.min(...outline.map((point) => point.x - body.position.x));
      right = Math.max(...outline.map((point) => point.x - body.position.x));
      top = Math.min(...outline.map((point) => point.y - body.position.y));
      bottom = Math.max(...outline.map((point) => point.y - body.position.y));
    } else {
      left = -body.radius;
      right = body.radius;
      top = -body.radius;
      bottom = body.radius;
    }
    body.position.x = Math.min(Math.max(body.position.x, -left), Math.max(-left, world.width - right));
    body.position.y = Math.min(Math.max(body.position.y, -top), Math.max(-top, world.height - bottom));
  }
}

/** Append a copy of each particle and body position to its trail and drop entries beyond TRAIL_LENGTH. */
function recordTrails(world) {
  for (const item of [...world.particles, ...world.bodies]) {
    let trail = world.trails.get(item.id);
    if (trail === undefined) {
      trail = [];
      world.trails.set(item.id, trail);
    }
    trail.push({ x: item.position.x, y: item.position.y });
    while (trail.length > TRAIL_LENGTH) trail.shift();
  }
}

/** Empty every trail recorded on the world. */
export function clearTrails(world) {
  world.trails.clear();
}

/** Advance the world by exactly one fixed tick. The constraint pass runs settings.constraintIterations times per substep. */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    integrateParticles(world, dt, substep);
    pullGrab(world);
    stepRigidBodies(world, dt);
    world.contacts = findContacts(world);
    resolveContacts(world);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
  recordTrails(world);
}
