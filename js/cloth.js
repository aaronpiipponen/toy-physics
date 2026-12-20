// Cloth patches, soft-body loops, ropes, tearing and distance constraint solving for the world.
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

/** Append a ring of unpinned soft-body particles around a center with closed-loop constraints and cross-loop internal constraints to the world and return the particles in loop order. */
export function makeSoftBodyLoop(world, center, count, radius) {
  const particles = [];
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
    const position = {
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
    };
    const particle = {
      id: world.nextId++,
      kind: "softBody",
      position,
      previous: { ...position },
      pinned: false,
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
  const crossCount = count % 2 === 0 ? half : count;
  for (let index = 0; index < crossCount; index += 1) {
    const a = particles[index];
    const b = particles[(index + half) % count];
    world.constraints.push({ a, b, rest: distance(a.position, b.position) });
  }
  return particles;
}

/** Append a rope of particles hanging below a start point with optional pinned start and end to the world and return the particles in order from the start end to the far end. */
export function makeRope(world, start, segments, spacing, pinStart = false, pinEnd = false) {
  const particles = [];
  for (let index = 0; index <= segments; index += 1) {
    const position = { x: start.x, y: start.y + index * spacing };
    const particle = {
      id: world.nextId++,
      kind: "rope",
      position,
      previous: { ...position },
      pinned: (pinStart && index === 0) || (pinEnd && index === segments),
    };
    world.particles.push(particle);
    particles.push(particle);
  }
  for (let index = 0; index < segments; index += 1) {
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

/** Satisfy every distance constraint in the world the given number of times. */
export function solveClothConstraints(world, iterations) {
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
 * Remove every constraint in the world whose length exceeds its rest length times
 * `world.settings.stretchLimit`. Modifies `world.constraints` in place.
 */
export function breakStretchedConstraints(world) {
  for (let index = world.constraints.length - 1; index >= 0; index -= 1) {
    const constraint = world.constraints[index];
    const length = distance(constraint.a.position, constraint.b.position);
    if (length > constraint.rest * world.settings.stretchLimit) {
      world.constraints.splice(index, 1);
    }
  }
}
