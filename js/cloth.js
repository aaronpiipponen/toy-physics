// Cloth patches, soft-body loops, ropes and distance constraint solving for the world.
import { distance } from "./vec2.js";

/**
 * Append a grid of particles of kind `cloth` with fresh world ids and a pinned top row to the world
 * and return its particles.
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

/** Pin a particle in place so the step stops integrating it. The world is the seam runtime tools pass. */
export function pinParticle(world, particle) {
  particle.pinned = true;
}

/** Unpin a particle so the step integrates it again. The world is the seam runtime tools pass. */
export function unpinParticle(world, particle) {
  particle.pinned = false;
}

/**
 * Remove every constraint whose endpoint distance exceeds its rest length plus
 * `world.settings.stretchLimit` in place, then satisfy the remaining distance constraints in the
 * world the given number of times.
 */
export function solveClothConstraints(world, iterations) {
  let index = 0;
  while (index < world.constraints.length) {
    const constraint = world.constraints[index];
    if (
      distance(constraint.a.position, constraint.b.position) >
      constraint.rest + world.settings.stretchLimit
    ) {
      world.constraints.splice(index, 1);
    } else {
      index += 1;
    }
  }
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    for (const constraint of world.constraints) {
      const { a, b, rest } = constraint;
      if (a.pinned && b.pinned) continue;
      const dx = b.position.x - a.position.x;
      const dy = b.position.y - a.position.y;
      const current = Math.sqrt(dx * dx + dy * dy);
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

/**
 * Append a closed loop of `count` particles of kind `softbody` around `center` at `radius` with
 * fresh world ids, one constraint between each consecutive pair including the last to the first,
 * and one across-loop constraint joining each particle in the first half of the loop to the
 * particle `Math.floor(count / 2)` positions later, and return its particles. Particle 0 sits at
 * the top of the loop, and `pinTop` pins it. Each constraint rest length is the initial distance
 * between its two particles.
 */
export function makeSoftBodyLoop(world, center, radius, count, pinTop) {
  const particles = [];
  for (let index = 0; index < count; index += 1) {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;
    const position = { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
    const particle = {
      id: world.nextId++,
      kind: "softbody",
      position,
      previous: { ...position },
      pinned: pinTop && index === 0,
    };
    world.particles.push(particle);
    particles.push(particle);
  }
  for (let index = 0; index < count; index += 1) {
    const a = particles[index];
    const b = particles[(index + 1) % count];
    world.constraints.push({ a, b, rest: distance(a.position, b.position) });
  }
  const half = Math.floor(count / 2);
  for (let index = 0; index < half; index += 1) {
    const a = particles[index];
    const b = particles[index + half];
    world.constraints.push({ a, b, rest: distance(a.position, b.position) });
  }
  return particles;
}

/**
 * Append a vertical chain of `count` particles of kind `rope` downward from `origin` at `spacing`
 * with fresh world ids and one constraint between each consecutive pair, and return its particles.
 * `pinFirst` pins particle 0 and `pinLast` pins the last particle. Each constraint rest length is
 * the initial distance between its two particles.
 */
export function makeRope(world, origin, count, spacing, pinFirst, pinLast) {
  const particles = [];
  for (let index = 0; index < count; index += 1) {
    const position = { x: origin.x, y: origin.y + index * spacing };
    const particle = {
      id: world.nextId++,
      kind: "rope",
      position,
      previous: { ...position },
      pinned: (index === 0 && pinFirst) || (index === count - 1 && pinLast),
    };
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
