// Trail history of recent particle and body positions.

/** Number of recent positions kept per particle or body. */
export const TRAIL_LENGTH = 48;

/** Return a new empty trail store mapping each item id to its array of recent positions. */
export function createTrails() {
  return new Map();
}

/**
 * Append the current position of every live particle and body to its trail, keep only the newest
 * TRAIL_LENGTH positions per trail, and delete every trail whose item is no longer in the world.
 * Reads the world without modifying it.
 */
export function recordTrails(trails, world) {
  const liveIds = new Set();
  for (const item of [...world.particles, ...world.bodies]) {
    liveIds.add(item.id);
    let positions = trails.get(item.id);
    if (positions === undefined) {
      positions = [];
      trails.set(item.id, positions);
    }
    positions.push({ x: item.position.x, y: item.position.y });
    if (positions.length > TRAIL_LENGTH) positions.splice(0, positions.length - TRAIL_LENGTH);
  }
  for (const id of trails.keys()) {
    if (!liveIds.has(id)) trails.delete(id);
  }
}
