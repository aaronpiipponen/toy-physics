// Trail history of recent particle and body positions and removal of trails for absent items.

/** Number of recent positions kept per particle or body. */
export const TRAIL_LENGTH = 48;

/** Return a new empty trail store mapping each item id to its array of recent positions. */
export function createTrails() {
  return new Map();
}

/**
 * Delete every trail whose item id is absent from the particles and bodies of the world. Reads the
 * world without modifying it and appends no positions.
 */
export function pruneTrails(trails, world) {
  const liveIds = new Set([...world.particles, ...world.bodies].map((item) => item.id));
  for (const id of trails.keys()) {
    if (!liveIds.has(id)) trails.delete(id);
  }
}

/**
 * Append the current position of every live particle and body to its trail, keep only the newest
 * TRAIL_LENGTH positions per trail, and delete absent trails through pruneTrails. Reads the world
 * without modifying it.
 */
export function recordTrails(trails, world) {
  for (const item of [...world.particles, ...world.bodies]) {
    let positions = trails.get(item.id);
    if (positions === undefined) {
      positions = [];
      trails.set(item.id, positions);
    }
    positions.push({ x: item.position.x, y: item.position.y });
    if (positions.length > TRAIL_LENGTH) positions.splice(0, positions.length - TRAIL_LENGTH);
  }
  pruneTrails(trails, world);
}
