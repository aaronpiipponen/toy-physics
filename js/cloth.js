// Cloth patches, soft-body loops, ropes and distance constraint solving for the world.
import { distance } from "./vec2.js";

/** Append a grid of particles with fresh world ids and a pinned top row to the world and return its particles. */
export function makeClothPatch(world, origin, columns, rows, spacing) {
  const grid = [];
  for (let row = 0; row < rows; row += 1) {
    grid.push([]);
    for (let column = 0; column < columns; column += 1) {
      const position = { x: origin.x + column * spacing, y: origin.y + row * spacing };
      const particle = {
        id: world.nextId++,
        kind: "cloth",
        position,
        previous: { ...position },
        pinned: row === 0,
      };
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

/** Append a closed loop of `count` soft-body particles around `center` with ring and brace constraints to the world and return its particles. */
export function makeSoftBody(world, center, radius, count) {
  const particles = [];
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2;
    const position = {
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius,
    };
    const particle = {
      id: world.nextId++,
      kind: "soft",
      position,
      previous: { ...position },
      pinned: false,
    };
    world.particles.push(particle);
    particles.push(particle);
  }
  for (let index = 0; index < count; index += 1) {
    const a = particles[index];
    const ring = particles[(index + 1) % count];
    world.constraints.push({ a, b: ring, rest: distance(a.position, ring.position) });
    const brace = particles[(index + 2) % count];
    world.constraints.push({ a, b: brace, rest: distance(a.position, brace.position) });
  }
  return particles;
}

/** Append a chain of `count` rope particles spaced downward from `origin`, pinning the start end when `pinnedStart` is true and the end particle when `pinnedEnd` is true, and return its particles. */
export function makeRope(world, origin, count, spacing, pinnedStart = false, pinnedEnd = false) {
  const particles = [];
  for (let index = 0; index < count; index += 1) {
    const position = { x: origin.x, y: origin.y + index * spacing };
    const particle = {
      id: world.nextId++,
      kind: "rope",
      position,
      previous: { ...position },
      pinned: (index === 0 && pinnedStart) || (index === count - 1 && pinnedEnd),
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

/** Pin a particle in place so the step stops integrating it. The world is the seam runtime tools pass. */
export function pinParticle(world, particle) {
  particle.pinned = true;
}

/** Unpin a particle so the step integrates it again. The world is the seam runtime tools pass. */
export function unpinParticle(world, particle) {
  particle.pinned = false;
}

/** Remove constraints whose length passes `settings.stretchLimit` times their rest length, then satisfy every remaining distance constraint in the world the given number of times. */
export function solveClothConstraints(world, iterations) {
  const limit = world.settings.stretchLimit;
  for (let index = world.constraints.length - 1; index >= 0; index -= 1) {
    const { a, b, rest } = world.constraints[index];
    if (distance(a.position, b.position) > rest * limit) {
      world.constraints.splice(index, 1);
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
