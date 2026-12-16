// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, makeRope, makeSoftBody, solveClothConstraints } from "./cloth.js";
import { MATERIALS, bodyOutline, makeFallingCircle, stepRigidBodies, wakeBody } from "./bodies.js";
import { solveContacts } from "./collision.js";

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
    nextId: 1,
    grab: null,
    recordedEvents: [],
    settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: { rope: { damping: 0.999 } }, windX: 120, stretchLimit: 2 },
    particles: [],
    constraints: [],
    bodies: [],
  };
  createOpeningState(world);
  return world;
}

/** Return the version of the saved scenario format written by serializeWorld. */
const SCENARIO_VERSION = 2;

/** Return true when value is a finite number. */
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

/** Return true when value is an object with finite numeric x and y fields. */
function isPoint(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    isFiniteNumber(value.x) &&
    isFiniteNumber(value.y)
  );
}

/** Throw an error naming the invalid part of a saved scenario. */
function invalidScenario(part) {
  throw new Error(`Invalid scenario: ${part}`);
}

/** Copy a world into the plain saved scenario shape. */
export function serializeWorld(world, paused) {
  return {
    version: SCENARIO_VERSION,
    seed: world.seed,
    tick: world.tick,
    settings: { ...world.settings },
    paused: Boolean(paused),
    nextId: world.nextId,
    particles: world.particles.map((particle) => ({
      id: particle.id,
      kind: particle.kind,
      position: { ...particle.position },
      previous: { ...particle.previous },
      pinned: particle.pinned,
    })),
    constraints: world.constraints.map((constraint) => ({
      a: constraint.a.id,
      b: constraint.b.id,
      rest: constraint.rest,
    })),
    bodies: world.bodies.map((body) => ({
      id: body.id,
      kind: body.kind,
      position: { ...body.position },
      velocity: { ...body.velocity },
      angle: body.angle,
      angularVelocity: body.angularVelocity,
      density: body.density,
      material: body.material,
      mass: body.mass,
      inertia: body.inertia,
      sleeping: body.sleeping,
      restTimer: body.restTimer,
      ...(body.kind === "polygon"
        ? { points: body.points.map((point) => ({ ...point })) }
        : { radius: body.radius }),
    })),
  };
}

/** Build a world from saved scenario data and throw on a bad shape or version. */
export function deserializeWorld(data, width, height) {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    invalidScenario("scenario must be an object");
  }
  if (data.version !== SCENARIO_VERSION) {
    invalidScenario(`unsupported version ${String(data.version)}`);
  }
  if (!isFiniteNumber(data.seed)) invalidScenario("seed must be a finite number");
  if (!Number.isInteger(data.tick) || data.tick < 0) {
    invalidScenario("tick must be a non-negative integer");
  }
  if (typeof data.paused !== "boolean") invalidScenario("paused must be a boolean");
  if (data.settings === null || typeof data.settings !== "object" || Array.isArray(data.settings)) {
    invalidScenario("settings must be an object");
  }
  for (const key of ["gravityY", "damping", "constraintIterations"]) {
    if (!isFiniteNumber(data.settings[key])) {
      invalidScenario(`settings.${key} must be a finite number`);
    }
  }
  if (!Array.isArray(data.particles)) invalidScenario("particles must be an array");
  if (!Array.isArray(data.constraints)) invalidScenario("constraints must be an array");
  if (!Array.isArray(data.bodies)) invalidScenario("bodies must be an array");
  if (!Number.isInteger(data.nextId) || data.nextId < 0) invalidScenario("nextId must be a non-negative integer");
  data.particles.forEach((particle, index) => {
    if (particle === null || typeof particle !== "object" || Array.isArray(particle)) {
      invalidScenario(`particles[${index}] must be an object`);
    }
    if (!Number.isInteger(particle.id) || particle.id < 0) invalidScenario(`particles[${index}].id must be a non-negative integer`);
    if (data.nextId <= particle.id) invalidScenario("nextId must be greater than every particle id");
    if (!isPoint(particle.position)) invalidScenario(`particles[${index}].position must have finite numeric x and y`);
    if (!isPoint(particle.previous)) invalidScenario(`particles[${index}].previous must have finite numeric x and y`);
    if (typeof particle.pinned !== "boolean") invalidScenario(`particles[${index}].pinned must be a boolean`);
  });
  data.bodies.forEach((body, index) => {
    if (body === null || typeof body !== "object" || Array.isArray(body)) {
      invalidScenario(`bodies[${index}] must be an object`);
    }
    if (!Number.isInteger(body.id) || body.id < 0) invalidScenario(`bodies[${index}].id must be a non-negative integer`);
    if (data.nextId <= body.id) invalidScenario("nextId must be greater than every body id");
    if (body.kind !== "circle" && body.kind !== "polygon") invalidScenario(`bodies[${index}].kind must be circle or polygon`);
    if (!isPoint(body.position)) invalidScenario(`bodies[${index}].position must have finite numeric x and y`);
    if (!isPoint(body.velocity)) invalidScenario(`bodies[${index}].velocity must have finite numeric x and y`);
    if (!isFiniteNumber(body.angle)) invalidScenario(`bodies[${index}].angle must be a finite number`);
    if (!isFiniteNumber(body.angularVelocity)) invalidScenario(`bodies[${index}].angularVelocity must be a finite number`);
    if (body.kind === "circle") {
      if (!isFiniteNumber(body.radius)) invalidScenario(`bodies[${index}].radius must be a finite number`);
    } else {
      if (!Array.isArray(body.points) || body.points.length < 3 || !body.points.every(isPoint)) {
        invalidScenario(`bodies[${index}].points must be an array of at least three finite points`);
      }
    }
    if (!isFiniteNumber(body.density)) invalidScenario(`bodies[${index}].density must be a finite number`);
    if (!Object.hasOwnProperty.call(MATERIALS, body.material)) invalidScenario(`bodies[${index}].material must name a known material`);
    if (!isFiniteNumber(body.mass)) invalidScenario(`bodies[${index}].mass must be a finite number`);
    if (!isFiniteNumber(body.inertia)) invalidScenario(`bodies[${index}].inertia must be a finite number`);
    if (typeof body.sleeping !== "boolean") invalidScenario(`bodies[${index}].sleeping must be a boolean`);
    if (!isFiniteNumber(body.restTimer) || body.restTimer < 0) invalidScenario(`bodies[${index}].restTimer must be a finite number at least 0`);
  });
  data.constraints.forEach((constraint, index) => {
    if (constraint === null || typeof constraint !== "object" || Array.isArray(constraint)) {
      invalidScenario(`constraints[${index}] must be an object`);
    }
    if (!data.particles.some((particle) => particle.id === constraint.a)) {
      invalidScenario(`constraints[${index}].a must name a particle id`);
    }
    if (!data.particles.some((particle) => particle.id === constraint.b)) {
      invalidScenario(`constraints[${index}].b must name a particle id`);
    }
    if (!isFiniteNumber(constraint.rest)) invalidScenario(`constraints[${index}].rest must be a finite number`);
  });
  const world = createWorld(data.seed, width, height);
  world.particles.length = 0;
  world.constraints.length = 0;
  world.bodies.length = 0;
  world.settings = { ...data.settings };
  world.tick = data.tick;
  world.nextId = data.nextId;
  for (const particle of data.particles) {
    world.particles.push({
      id: particle.id,
      kind: particle.kind,
      position: { ...particle.position },
      previous: { ...particle.previous },
      pinned: particle.pinned,
    });
  }
  for (const constraint of data.constraints) {
    world.constraints.push({
      a: world.particles.find((particle) => particle.id === constraint.a),
      b: world.particles.find((particle) => particle.id === constraint.b),
      rest: constraint.rest,
    });
  }
  for (const body of data.bodies) {
    if (body.kind === "polygon") {
      world.bodies.push({
        id: body.id,
        kind: body.kind,
        position: { ...body.position },
        velocity: { ...body.velocity },
        angle: body.angle,
        angularVelocity: body.angularVelocity,
        points: body.points.map((point) => ({ ...point })),
        density: body.density,
        material: body.material,
        sleeping: body.sleeping,
        restTimer: body.restTimer,
        mass: body.mass,
        inertia: body.inertia,
      });
    } else {
      world.bodies.push({
        id: body.id,
        kind: body.kind,
        position: { ...body.position },
        velocity: { ...body.velocity },
        angle: body.angle,
        angularVelocity: body.angularVelocity,
        radius: body.radius,
        density: body.density,
        material: body.material,
        sleeping: body.sleeping,
        restTimer: body.restTimer,
        mass: body.mass,
        inertia: body.inertia,
      });
    }
  }
  return world;
}

/** Populate a world with the seeded opening cloth patches, soft body, rope and falling circles. */
export function createOpeningState(world) {
  makeClothPatch(world, { x: Math.min(120, Math.max(0, world.width - 9 * 28)), y: 60 }, 10, 6, 28);
  makeClothPatch(world, { x: Math.min(540, Math.max(0, world.width - 7 * 26)), y: 80 }, 8, 5, 26);
  makeSoftBody(world, { x: Math.min(790, Math.max(46, world.width - 46)), y: 170 }, 46, 10);
  makeRope(world, { x: Math.min(430, Math.max(0, world.width - 7 * 24)), y: 44 }, 7, 24, true);
  makeFallingCircle(world, { x: Math.min(200, Math.max(18, world.width - 18)), y: 80 }, 18);
  makeFallingCircle(world, { x: Math.min(320, Math.max(14, world.width - 14)), y: 40 }, 14);
  makeFallingCircle(world, { x: Math.min(420, Math.max(22, world.width - 22)), y: 120 }, 22);
  return world;
}

/** Integrate verlet particles for one substep with gravity, damping and wind. */
function integrateParticles(world, dt) {
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const override = world.settings.kinds[particle.kind];
    const damping = override?.damping ?? world.settings.damping;
    const gravityStep = (override?.gravityY ?? world.settings.gravityY) * dt * dt;
    const windStep = world.settings.windX * dt * dt;
    const vx = (particle.position.x - particle.previous.x) * damping;
    const vy = (particle.position.y - particle.previous.y) * damping;
    particle.previous.x = particle.position.x;
    particle.previous.y = particle.position.y;
    particle.position.x += vx + windStep;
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
  if (target.pinned) return;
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
    const outline = bodyOutline(body);
    let minX;
    let maxX;
    let lowest;
    if (outline.kind === "circle") {
      minX = outline.center.x - outline.radius;
      maxX = outline.center.x + outline.radius;
      lowest = outline.center.y + outline.radius;
    } else {
      minX = Math.min(...outline.points.map((point) => point.x));
      maxX = Math.max(...outline.points.map((point) => point.x));
      lowest = Math.max(...outline.points.map((point) => point.y));
    }
    if (minX < 0) {
      body.position.x -= minX;
      body.velocity.x = Math.abs(body.velocity.x);
    } else if (maxX > world.width) {
      body.position.x -= maxX - world.width;
      body.velocity.x = -Math.abs(body.velocity.x);
    }
    if (lowest > world.height) {
      body.position.y -= lowest - world.height;
    }
  }
}

/** Set the world size and clamp every body and particle inside the new bounds. */
export function resizeWorld(world, width, height) {
  world.width = width;
  world.height = height;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    let minX;
    let maxX;
    let minY;
    let maxY;
    if (outline.kind === "polygon") {
      minX = Math.min(...outline.points.map((point) => point.x));
      maxX = Math.max(...outline.points.map((point) => point.x));
      minY = Math.min(...outline.points.map((point) => point.y));
      maxY = Math.max(...outline.points.map((point) => point.y));
    } else {
      minX = outline.center.x - outline.radius;
      maxX = outline.center.x + outline.radius;
      minY = outline.center.y - outline.radius;
      maxY = outline.center.y + outline.radius;
    }
    let shiftX = 0;
    if (maxX - minX >= width) shiftX = width / 2 - (minX + maxX) / 2;
    else if (minX < 0) shiftX = -minX;
    else if (maxX > width) shiftX = width - maxX;
    let shiftY = 0;
    if (maxY - minY >= height) shiftY = height / 2 - (minY + maxY) / 2;
    else if (minY < 0) shiftY = -minY;
    else if (maxY > height) shiftY = height - maxY;
    body.position.x += shiftX;
    body.position.y += shiftY;
    if (shiftX !== 0) body.velocity.x = 0;
    if (shiftY !== 0) body.velocity.y = 0;
  }
  for (const particle of world.particles) {
    particle.position.x = Math.min(Math.max(particle.position.x, 0), width);
    particle.position.y = Math.min(Math.max(particle.position.y, 0), height);
    particle.previous.x = Math.min(Math.max(particle.previous.x, 0), width);
    particle.previous.y = Math.min(Math.max(particle.previous.y, 0), height);
  }
  if (world.grab) {
    world.grab.point.x = Math.min(Math.max(world.grab.point.x, 0), width);
    world.grab.point.y = Math.min(Math.max(world.grab.point.y, 0), height);
  }
}

/**
 * Advance the world by exactly one fixed tick.
 *
 * Each substep runs these steps in order: 1. `pullGrab(world)`, 2. `integrateParticles(world, dt)`,
 * 3. `stepRigidBodies(world, dt)`, 4. `solveContacts(world, dt)`,
 * 5. `solveClothConstraints(world, world.settings.constraintIterations)`, 6. `collideParticles(world)`,
 * 7. `collideBodies(world)`. The tick increments by one after the substeps complete.
 */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    pullGrab(world);
    integrateParticles(world, dt);
    stepRigidBodies(world, dt);
    solveContacts(world, dt);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
}
