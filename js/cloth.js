// Cloth patches, soft bodies, ropes, pinning and distance constraint solving for the world.
import { distance } from "./vec2.js";

/** Append a grid of particles with fresh world ids and a pinned top row to the world and return its particles. */
export function makeClothPatch(world, origin, columns, rows, spacing) {
  const grid = [];
  for (let row = 0; row < rows; row += 1) {
    grid.push([]);
    for (let column = 0; column < columns; column += 1) {
      const position = { x: origin.x + column * spacing, y: origin.y + row * spacing };
      const particle = { id: world.nextId, kind: "cloth", position, previous: { ...position }, pinned: row === 0 };
      world.nextId += 1;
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

/** Append a closed loop of soft particles to the world and return its particles. */
export function makeSoftBody(world, center, radius, segments) {
  const particles = [];
  for (let index = 0; index < segments; index += 1) {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / segments;
    const position = {
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
    };
    const particle = { id: world.nextId, kind: "soft", position, previous: { ...position }, pinned: false };
    world.nextId += 1;
    world.particles.push(particle);
    particles.push(particle);
  }
  for (let index = 0; index < segments; index += 1) {
    const a = particles[index];
    const b = particles[(index + 1) % segments];
    world.constraints.push({ a, b, rest: distance(a.position, b.position) });
  }
  if (segments % 2 === 0) {
    for (let index = 0; index < segments / 2; index += 1) {
      const a = particles[index];
      const b = particles[index + segments / 2];
      world.constraints.push({ a, b, rest: distance(a.position, b.position) });
    }
  }
  return particles;
}

/** Append a row of rope particles to the world and return its particles. */
export function makeRope(world, origin, segments, spacing, pinnedStart) {
  const particles = [];
  for (let index = 0; index <= segments; index += 1) {
    const position = { x: origin.x + index * spacing, y: origin.y };
    const particle = {
      id: world.nextId,
      kind: "rope",
      position,
      previous: { ...position },
      pinned: pinnedStart && index === 0,
    };
    world.nextId += 1;
    world.particles.push(particle);
    particles.push(particle);
  }
  for (let index = 0; index < segments; index += 1) {
    const a = particles[index];
    const b = particles[index + 1];
    world.constraints.push({ a, b, rest: spacing });
  }
  return particles;
}

/** Satisfy every distance constraint in the world the given number of times. Constraints stretched past `settings.stretchLimit` times their rest length leave the world before the iterations run. */
export function solveClothConstraints(world, iterations) {
  world.constraints = world.constraints.filter((constraint) => distance(constraint.a.position, constraint.b.position) <= constraint.rest * world.settings.stretchLimit);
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

/** Pin a particle at its current position. */
export function pinParticle(world, particle) {
  particle.pinned = true;
  particle.previous.x = particle.position.x;
  particle.previous.y = particle.position.y;
}

/** Release a particle from its pin. */
export function unpinParticle(world, particle) {
  particle.pinned = false;
}
