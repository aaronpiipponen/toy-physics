// Cloth patches, soft-body loops, ropes and distance constraint solving for the world.
import { distance } from "./vec2.js";

/** Return how many times a constraint's rest length it may stretch before it breaks. */
export const BREAK_STRETCH = 4;

function addParticle(world, kind, position, pinned) {
  const particle = {
    id: world.nextId++,
    kind,
    position: { x: position.x, y: position.y },
    previous: { x: position.x, y: position.y },
    pinned,
  };
  world.particles.push(particle);
  return particle;
}

function addConstraint(world, a, b) {
  const constraint = { a, b, rest: distance(a.position, b.position), stretchLimit: BREAK_STRETCH };
  world.constraints.push(constraint);
  return constraint;
}

/** Append a grid of cloth particles with fresh world ids and a pinned top row to the world and return its particles. */
export function makeClothPatch(world, origin, columns, rows, spacing) {
  const grid = [];
  for (let row = 0; row < rows; row += 1) {
    grid.push([]);
    for (let column = 0; column < columns; column += 1) {
      const position = { x: origin.x + column * spacing, y: origin.y + row * spacing };
      grid[row].push(addParticle(world, "cloth", position, row === 0));
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      if (column + 1 < columns) addConstraint(world, grid[row][column], grid[row][column + 1]);
      if (row + 1 < rows) addConstraint(world, grid[row][column], grid[row + 1][column]);
    }
  }
  return grid.flat();
}

/** Append a soft-body loop of `segments` particles around a circle to the world with closed-loop constraints and return its particles. */
export function makeSoftBodyLoop(world, center, radius, segments) {
  const loop = [];
  for (let index = 0; index < segments; index += 1) {
    const angle = (index / segments) * Math.PI * 2;
    const position = { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
    loop.push(addParticle(world, "soft", position, false));
  }
  for (let index = 0; index < segments; index += 1) {
    addConstraint(world, loop[index], loop[(index + 1) % segments]);
  }
  return loop;
}

/** Append a rope chain of `segments` links from `start` to `end` to the world; `pinStart` and `pinEnd` pin the chain ends and the particles are returned in order. */
export function makeRope(world, start, end, segments, pinStart = true, pinEnd = false) {
  const rope = [];
  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments;
    const position = { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
    const pinned = (index === 0 && pinStart) || (index === segments && pinEnd);
    rope.push(addParticle(world, "rope", position, pinned));
  }
  for (let index = 0; index < segments; index += 1) {
    addConstraint(world, rope[index], rope[index + 1]);
  }
  return rope;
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
 * Satisfy every distance constraint in the world the given number of times. A constraint whose
 * length passes its stretch limit breaks and is removed from the world. Unpinned endpoints split
 * the correction; a pinned endpoint takes the whole correction.
 */
export function solveClothConstraints(world, iterations) {
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    for (let index = 0; index < world.constraints.length; ) {
      const constraint = world.constraints[index];
      const { a, b, rest } = constraint;
      const dx = b.position.x - a.position.x;
      const dy = b.position.y - a.position.y;
      const current = Math.sqrt(dx * dx + dy * dy);
      const limit = rest * constraint.stretchLimit;
      if (current > limit) {
        world.constraints.splice(index, 1);
        continue;
      }
      if (!(a.pinned && b.pinned) && current > 0) {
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
      index += 1;
    }
  }
}
