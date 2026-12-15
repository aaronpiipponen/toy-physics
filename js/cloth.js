// Cloth patches, soft bodies, ropes, pin helpers and distance constraint solving for the world.
import { distance } from "./vec2.js";

/** Append a pinned grid of particles to the world and return its particles. */
export function makeClothPatch(world, origin, columns, rows, spacing) {
  const grid = [];
  for (let row = 0; row < rows; row += 1) {
    grid.push([]);
    for (let column = 0; column < columns; column += 1) {
      const position = { x: origin.x + column * spacing, y: origin.y + row * spacing };
      const particle = { kind: "cloth", position, previous: { ...position }, pinned: row === 0 };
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

/** Append a closed loop of soft particles with its top particle pinned and return its particles. */
export function makeSoftBody(world, center, radius, segments) {
  const particles = [];
  for (let i = 0; i < segments; i += 1) {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / segments;
    const position = {
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
    };
    const particle = { kind: "soft", position, previous: { ...position }, pinned: i === 0 };
    world.particles.push(particle);
    particles.push(particle);
  }
  for (let i = 0; i < segments; i += 1) {
    const a = particles[i];
    const b = particles[(i + 1) % segments];
    world.constraints.push({ a, b, rest: distance(a.position, b.position) });
  }
  for (let i = 0; i < segments; i += 1) {
    const a = particles[i];
    const b = particles[(i + 2) % segments];
    world.constraints.push({ a, b, rest: distance(a.position, b.position) });
  }
  for (let i = 0; i < segments / 2; i += 1) {
    const a = particles[i];
    const b = particles[i + segments / 2];
    world.constraints.push({ a, b, rest: distance(a.position, b.position) });
  }
  return particles;
}

/** Append a vertical chain of rope particles and return its particles. */
export function makeRope(world, origin, segments, spacing, pinStart, pinEnd) {
  const particles = [];
  for (let i = 0; i < segments; i += 1) {
    const position = { x: origin.x, y: origin.y + i * spacing };
    const particle = {
      kind: "rope",
      position,
      previous: { ...position },
      pinned: (i === 0 && pinStart) || (i === segments - 1 && pinEnd),
    };
    world.particles.push(particle);
    particles.push(particle);
  }
  for (let i = 0; i + 1 < segments; i += 1) {
    world.constraints.push({ a: particles[i], b: particles[i + 1], rest: spacing });
  }
  return particles;
}

/** Pin a particle at its current position with zero velocity. */
export function pinParticle(particle) {
  particle.pinned = true;
  particle.previous.x = particle.position.x;
  particle.previous.y = particle.position.y;
}

/** Clear the pinned flag on a particle. */
export function unpinParticle(particle) {
  particle.pinned = false;
}

/** Satisfy every distance constraint in the world the given number of times. Constraints stretched past rest times settings.stretchLimit leave world.constraints at the start of the pass, and a torn constraint never returns. */
export function solveClothConstraints(world, iterations) {
  world.constraints = world.constraints.filter(
    (constraint) => distance(constraint.a.position, constraint.b.position) <= constraint.rest * world.settings.stretchLimit,
  );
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
