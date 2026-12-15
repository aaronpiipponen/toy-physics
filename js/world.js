// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, solveClothConstraints } from "./cloth.js";
import { makeFallingCircle, stepFallingBodies } from "./bodies.js";

/** Return the fixed duration in seconds of one simulation tick. */
export const FIXED_DT = 1 / 120;

/** Return the number of substeps in one fixed tick. */
export const SUBSTEPS = 2;

/** Return the fixed seed of the opening scene. */
export const SEED = 1234;

/** Create a world and populate it with the seeded opening scene. */
export function createWorld(seed, width, height) {
  const world = {
    seed,
    rng: createRng(seed),
    tick: 0,
    width,
    height,
    settings: { gravityY: 900, damping: 0.99, constraintIterations: 3 },
    particles: [],
    constraints: [],
    bodies: [],
    recordedEvents: [],
    nextId: 1,
  };
  createOpeningState(world);
  return world;
}

/** Return the version of the saved scenario format written by serializeWorld. */
const SCENARIO_VERSION = 1;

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
    particles: world.particles.map((particle) => ({
      position: { ...particle.position },
      previous: { ...particle.previous },
      pinned: particle.pinned,
    })),
    constraints: world.constraints.map((constraint) => ({
      a: world.particles.indexOf(constraint.a),
      b: world.particles.indexOf(constraint.b),
      rest: constraint.rest,
    })),
    bodies: world.bodies.map((body) => ({
      kind: body.kind,
      position: { ...body.position },
      velocity: { ...body.velocity },
      radius: body.radius,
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
  data.particles.forEach((particle, index) => {
    if (particle === null || typeof particle !== "object" || Array.isArray(particle)) {
      invalidScenario(`particles[${index}] must be an object`);
    }
    if (!isPoint(particle.position)) invalidScenario(`particles[${index}].position must have finite numeric x and y`);
    if (!isPoint(particle.previous)) invalidScenario(`particles[${index}].previous must have finite numeric x and y`);
    if (typeof particle.pinned !== "boolean") invalidScenario(`particles[${index}].pinned must be a boolean`);
  });
  data.bodies.forEach((body, index) => {
    if (body === null || typeof body !== "object" || Array.isArray(body)) {
      invalidScenario(`bodies[${index}] must be an object`);
    }
    if (typeof body.kind !== "string") invalidScenario(`bodies[${index}].kind must be a string`);
    if (!isPoint(body.position)) invalidScenario(`bodies[${index}].position must have finite numeric x and y`);
    if (!isPoint(body.velocity)) invalidScenario(`bodies[${index}].velocity must have finite numeric x and y`);
    if (!isFiniteNumber(body.radius)) invalidScenario(`bodies[${index}].radius must be a finite number`);
  });
  data.constraints.forEach((constraint, index) => {
    if (constraint === null || typeof constraint !== "object" || Array.isArray(constraint)) {
      invalidScenario(`constraints[${index}] must be an object`);
    }
    if (!Number.isInteger(constraint.a) || constraint.a < 0 || constraint.a >= data.particles.length) {
      invalidScenario(`constraints[${index}].a must be a particle index`);
    }
    if (!Number.isInteger(constraint.b) || constraint.b < 0 || constraint.b >= data.particles.length) {
      invalidScenario(`constraints[${index}].b must be a particle index`);
    }
    if (!isFiniteNumber(constraint.rest)) invalidScenario(`constraints[${index}].rest must be a finite number`);
  });
  const world = createWorld(data.seed, width, height);
  world.particles.length = 0;
  world.constraints.length = 0;
  world.bodies.length = 0;
  world.settings.gravityY = data.settings.gravityY;
  world.settings.damping = data.settings.damping;
  world.settings.constraintIterations = data.settings.constraintIterations;
  world.tick = data.tick;
  for (const particle of data.particles) {
    world.particles.push({
      position: { ...particle.position },
      previous: { ...particle.previous },
      pinned: particle.pinned,
    });
  }
  for (const constraint of data.constraints) {
    world.constraints.push({
      a: world.particles[constraint.a],
      b: world.particles[constraint.b],
      rest: constraint.rest,
    });
  }
  for (const body of data.bodies) {
    world.bodies.push({
      kind: body.kind,
      position: { ...body.position },
      velocity: { ...body.velocity },
      radius: body.radius,
    });
  }
  return world;
}

/** Populate a world with the seeded opening cloth patch and falling circles. */
export function createOpeningState(world) {
  makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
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
    stepFallingBodies(world, dt);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
}
