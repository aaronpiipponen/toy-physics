// Cloth patches, soft-body loops, ropes, pinning and distance-constraint solving for the world.
import { distance } from "./vec2.js";

/** Create one particle stamped with a fresh world id, kind (`"cloth"`, `"soft"`, `"rope"` or `"particle"`) and unpinned unless pinned is true. */
export function makeParticle(world, position, kind = "particle", pinned = false) {
  const particle = {
    id: world.nextId++, kind,
    position: { x: position.x, y: position.y },
    previous: { x: position.x, y: position.y },
    pinned,
  };
  world.particles.push(particle);
  return particle;
}

/** Add a distance constraint between two particles with the given rest length in pixels; breakStretch is the stretch ratio past which it breaks when given. */
export function addConstraint(world, a, b, rest = distance(a.position, b.position), breakStretch = undefined) {
  const constraint = { a, b, rest };
  if (breakStretch !== undefined) constraint.breakStretch = breakStretch;
  world.constraints.push(constraint);
  return constraint;
}

/** Append a grid of cloth particles at the spacing in pixels with structural neighbor constraints and a pinned top row to the world and return its particles in row order. */
export function makeClothPatch(world, origin, columns, rows, spacing) {
  const grid = [];
  for (let row = 0; row < rows; row += 1) {
    grid.push([]);
    for (let column = 0; column < columns; column += 1) {
      const position = { x: origin.x + column * spacing, y: origin.y + row * spacing };
      grid[row].push(makeParticle(world, position, "cloth", row === 0));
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

/**
 * Append a soft body: `count` particles in a closed loop of the given radius in pixels around center, with constraints between neighbors and across the loop. Returns its particles. Defaults: count 8, radius 26.
 */
export function makeSoftBody(world, center, radius = 26, count = 8) {
  const particles = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    particles.push(makeParticle(world, { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius }, "soft", false));
  }
  for (let i = 0; i < count; i += 1) {
    addConstraint(world, particles[i], particles[(i + 1) % count]);
  }
  // Internal chords keep the loop's shape against itself.
  for (let i = 0; i < count; i += 1) {
    if (count > 4) addConstraint(world, particles[i], particles[(i + 2) % count]);
  }
  return particles;
}

/**
 * Append a rope: a chain of `count` particles starting at `start`, each `spacing` pixels below the previous one, joined by neighbor constraints. `pinnedStart` (default true) pins the first particle; pass false for a free rope. Returns its particles.
 */
export function makeRope(world, start, count = 8, spacing = 18, pinnedStart = true) {
  const particles = [];
  for (let i = 0; i < count; i += 1) {
    particles.push(makeParticle(world, { x: start.x, y: start.y + i * spacing }, "rope", i === 0 && pinnedStart));
  }
  for (let i = 0; i + 1 < count; i += 1) addConstraint(world, particles[i], particles[i + 1]);
  return particles;
}

/** Pin a particle in place so the step stops integrating it. */
export function pinParticle(world, particle) { particle.pinned = true; }

/** Unpin a particle so the step integrates it again. */
export function unpinParticle(world, particle) { particle.pinned = false; }

/**
 * Satisfy every distance constraint the given number of times. A constraint breaks and is removed when its current length passes its stretch limit: its own breakStretch when set, else the world setting stretchLimit (a ratio of current to rest length), when that setting is a finite number above 1.
 */
export function solveClothConstraints(world, iterations) {
  const worldLimit = world.settings?.stretchLimit;
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    for (let i = world.constraints.length - 1; i >= 0; i -= 1) {
      const constraint = world.constraints[i];
      const { a, b, rest } = constraint;
      const dx = b.position.x - a.position.x;
      const dy = b.position.y - a.position.y;
      const current = Math.sqrt(dx * dx + dy * dy);
      if (current === 0) continue;
      const limit = constraint.breakStretch ?? worldLimit;
      if (typeof limit === "number" && limit > 1 && current > rest * limit) {
        world.constraints.splice(i, 1);
        continue;
      }
      if (a.pinned && b.pinned) continue;
      const difference = (current - rest) / current;
      if (a.pinned) {
        b.position.x -= dx * difference; b.position.y -= dy * difference;
      } else if (b.pinned) {
        a.position.x += dx * difference; a.position.y += dy * difference;
      } else {
        a.position.x += dx * difference * 0.5; a.position.y += dy * difference * 0.5;
        b.position.x -= dx * difference * 0.5; b.position.y -= dy * difference * 0.5;
      }
    }
  }
}
