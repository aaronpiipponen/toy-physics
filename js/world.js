// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, solveClothConstraints } from "./cloth.js";
import { bodyOutline, makeFallingCircle, stepRigidBodies } from "./bodies.js";
import { solveContacts } from "./collision.js";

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
    nextId: 1,
  };
  createOpeningState(world);
  return world;
}

/** Populate a world with the seeded opening cloth patch and rigid circles. */
export function createOpeningState(world) {
  makeClothPatch(world, { x: Math.min(120, Math.max(0, world.width - 9 * 28)), y: 60 }, 10, 6, 28);
  makeFallingCircle(world, { x: Math.min(200, Math.max(18, world.width - 18)), y: 80 }, 18);
  makeFallingCircle(world, { x: Math.min(320, Math.max(14, world.width - 14)), y: 40 }, 14);
  makeFallingCircle(world, { x: Math.min(420, Math.max(22, world.width - 22)), y: 120 }, 22);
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

/** Advance the world by exactly one fixed tick. */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    integrateParticles(world, dt);
    stepRigidBodies(world, dt);
    solveContacts(world, dt);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
}
