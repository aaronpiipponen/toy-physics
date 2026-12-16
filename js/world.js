// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, makeRope, makeSoftBody, solveClothConstraints } from "./cloth.js";
import { makeFallingCircle, stepFallingBodies } from "./bodies.js";

/** The fixed duration in seconds of one simulation tick. */
export const FIXED_DT = 1 / 120;

/** The number of substeps in one fixed tick. */
export const SUBSTEPS = 2;

/** The fixed seed of the opening scene. */
export const SEED = 1234;

/** Create a world and populate it with the seeded opening scene. */
export function createWorld(seed, width, height) {
  const world = {
    seed,
    rng: createRng(seed),
    tick: 0,
    width,
    height,
    settings: { gravityY: 900, damping: 0.99, constraintIterations: 3, kinds: { rope: { damping: 0.999 } }, windX: 120, stretchLimit: 2 },
    particles: [],
    constraints: [],
    bodies: [],
    nextId: 1,
  };
  createOpeningState(world);
  return world;
}

/** Populate a world with the seeded opening cloth patches, soft body, rope and falling circles. */
export function createOpeningState(world) {
  makeClothPatch(world, { x: 120, y: 60 }, 10, 6, 28);
  makeClothPatch(world, { x: 540, y: 80 }, 8, 5, 26);
  makeSoftBody(world, { x: 790, y: 170 }, 46, 10);
  makeRope(world, { x: 430, y: 44 }, 7, 24, true);
  makeFallingCircle(world, { x: 200, y: 80 }, 18);
  makeFallingCircle(world, { x: 320, y: 40 }, 14);
  makeFallingCircle(world, { x: 420, y: 120 }, 22);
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

/**
 * Advance the world by exactly one fixed tick.
 *
 * Each substep runs these steps in order: 1. `integrateParticles(world, dt)`,
 * 2. the one body step, 3. `solveClothConstraints(world, world.settings.constraintIterations)`,
 * 4. `collideParticles(world)`, 5. `collideBodies(world)`.
 * The constraint pass in step 3 runs `settings.constraintIterations` times in each substep.
 * Between steps 1 and 2 sits the grab call slot, and the slot holds no call.
 * The tick increments by one after the substeps complete.
 */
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
