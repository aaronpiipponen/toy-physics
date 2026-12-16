// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, solveClothConstraints } from "./cloth.js";
import { bodyOutline, makeFallingCircle, stepRigidBodies } from "./bodies.js";
import { findContacts } from "./narrowphase.js";
import { resolveContacts } from "./solver.js";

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
    settings: { gravityY: 300, damping: 0.99, constraintIterations: 3 },
    particles: [],
    constraints: [],
    bodies: [],
    contacts: [],
    nextId: 1,
    grab: null,
  };
  createOpeningState(world);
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

/** Clamp bodies inside the world walls and at the floor. */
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

/** Advance the world by exactly one fixed tick. */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    integrateParticles(world, dt);
    stepRigidBodies(world, dt);
    world.contacts = findContacts(world);
    resolveContacts(world);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
}
