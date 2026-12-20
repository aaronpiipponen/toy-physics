// Cloth patches, soft-body loops, ropes and distance constraint solving for the world.
import { distance } from "./vec2.js";

/**
 * Append a grid of cloth particles with fresh world ids, `kind: "cloth"` and a pinned top row to the
 * world and return its particles.
 */
export function makeClothPatch(world, origin, columns, rows, spacing) {
  const grid = [];
  for (let row = 0; row < rows; row += 1) {
    grid.push([]);
    for (let column = 0; column < columns; column += 1) {
      const position = { x: origin.x + column * spacing, y: origin.y + row * spacing };
      const particle = { id: world.nextId++, kind: "cloth", position, previous: { ...position }, pinned: row === 0 };
      world.particles.push(particle);
      grid[row].push(particle);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      if (column + 1 < columns) {
        const a = grid[row][column];
        const b = grid[row][column + 1];
        world.constraints.push({ a, b, rest: distance(a.position, b.position) });
      }
      if (row + 1 < rows) {
        const a = grid[row][column];
        const b = grid[row + 1][column];
        world.constraints.push({ a, b, rest: distance(a.position, b.position) });
      }
    }
  }
  return grid.flat();
}

/**
 * Append a closed loop of `count` soft-body particles to the world, arranged around `center` at
 * `radius` with index 0 at the top, `kind: "soft"`, fresh world ids and unpinned particles. Each
 * particle is joined to the next by a distance constraint, closing from the last particle back to
 * index 0. For a `count` greater than 3, each particle at index `i` is also joined by a distance
 * constraint to the particle at index `i + 2` when `i + 2 < count`. Return the particles in loop
 * order, top first.
 */
export function makeSoftBody(world, center, radius, count) {
  const particles = [];
  for (let index = 0; index < count; index += 1) {
    const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
    const position = { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
    const particle = { id: world.nextId++, kind: "soft", position, previous: { ...position }, pinned: false };
    world.particles.push(particle);
    particles.push(particle);
  }
  for (let index = 0; index < count; index += 1) {
    const a = particles[index];
    const b = particles[(index + 1) % count];
    world.constraints.push({ a, b, rest: distance(a.position, b.position) });
  }
  if (count > 3) {
    for (let index = 0; index + 2 < count; index += 1) {
      const a = particles[index];
      const b = particles[index + 2];
      world.constraints.push({ a, b, rest: distance(a.position, b.position) });
    }
  }
  return particles;
}

/**
 * Append a rope of `count` particles straight down from `origin` at `spacing` with `kind: "rope"`
 * and fresh world ids, joining each particle to the next by a distance constraint. The first
 * particle is pinned when `pinStart` is true, and the last when `pinEnd` is true. Return the
 * particles in chain order from `origin` downward.
 */
export function makeRope(world, origin, count, spacing, pinStart = false, pinEnd = false) {
  const particles = [];
  for (let index = 0; index < count; index += 1) {
    const position = { x: origin.x, y: origin.y + index * spacing };
    const pinned = (index === 0 && pinStart) || (index === count - 1 && pinEnd);
    const particle = { id: world.nextId++, kind: "rope", position, previous: { ...position }, pinned };
    world.particles.push(particle);
    particles.push(particle);
  }
  for (let index = 0; index + 1 < count; index += 1) {
    const a = particles[index];
    const b = particles[index + 1];
    world.constraints.push({ a, b, rest: distance(a.position, b.position) });
  }
  return particles;
}

/** Pin a particle in place so the step stops integrating it. The world is the seam runtime tools pass. */
export function pinParticle(world, particle) {
  particle.pinned = true;
}

/** Unpin a particle so the step integrates it again from rest by copying its current position into `previous`. The world is the seam runtime tools pass. */
export function unpinParticle(world, particle) {
  particle.pinned = false;
  particle.previous = { ...particle.position };
}

/**
 * Satisfy every distance constraint in the world the given number of times, removing any constraint
 * whose length exceeds its rest length by more than `settings.stretchLimit`.
 */
export function solveClothConstraints(world, iterations) {
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    for (let index = 0; index < world.constraints.length; index += 1) {
      const { a, b, rest } = world.constraints[index];
      const dx = b.position.x - a.position.x;
      const dy = b.position.y - a.position.y;
      const current = Math.sqrt(dx * dx + dy * dy);
      if (current - rest > world.settings.stretchLimit) {
        world.constraints.splice(index, 1);
        index -= 1;
        continue;
      }
      if (a.pinned && b.pinned) continue;
      if (current === 0) continue;
      const difference = (current - rest) / current;
      if (a.pinned) {
        b.position.x -= dx * difference;
        b.position.y -= dy * difference;
      } else if (b.pinned) {
        a.position.x += dx * difference;
        a.position.y += dy * difference;
      } else {
        a.position.x += dx * difference * 0.5;
        a.position.y += dy * difference * 0.5;
        b.position.x -= dx * difference * 0.5;
        b.position.y -= dy * difference * 0.5;
      }
    }
  }
}
