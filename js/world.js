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
    settings: { gravityY: 900, damping: 0.995, constraintIterations: 3, kinds: {}, wind: { x: 140, y: 0 }, stretchLimit: 1.5 },
    particles: [],
    constraints: [],
    bodies: [],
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

/** Advance the world by exactly one fixed tick. The constraint pass runs settings.constraintIterations times per substep. */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    integrateParticles(world, dt, substep);
    stepFallingBodies(world, dt);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
}
