// The DOM free fixed step world and its step loop.
import { createRng } from "./rng.js";
import { makeClothPatch, solveClothConstraints } from "./cloth.js";
import { bodyOutline, makeFallingCircle, stepFallingBodies } from "./bodies.js";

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
    grab: null,
    recordedEvents: [],
    nextId: 1,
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

/** Pull the grabbed target toward the grab point for one substep. */
function pullGrab(world) {
  if (!world.grab) return;
  const { target, point } = world.grab;
  if (target.pinned) return;
  if (world.particles.includes(target)) {
    target.position.x += (point.x - target.position.x) * 0.25;
    target.position.y += (point.y - target.position.y) * 0.25;
    target.previous = { x: target.position.x, y: target.position.y };
  } else {
    target.velocity.x = (point.x - target.position.x) * 12;
    target.velocity.y = (point.y - target.position.y) * 12;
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

/** Advance the world by exactly one fixed tick. */
export function stepWorld(world) {
  const dt = FIXED_DT / SUBSTEPS;
  for (let substep = 0; substep < SUBSTEPS; substep += 1) {
    pullGrab(world);
    integrateParticles(world, dt);
    stepFallingBodies(world, dt);
    solveClothConstraints(world, world.settings.constraintIterations);
    collideParticles(world);
    collideBodies(world);
  }
  world.tick += 1;
}
