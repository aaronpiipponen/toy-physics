// Spatial hash broadphase returning candidate body pairs from cell buckets.
import { bodyBounds } from "./bodies.js";

/** Edge length in world units of one hash cell. */
export const HASH_CELL_SIZE = 64;

/**
 * Return every distinct body pair that shares at least one hash cell, as `{ a, b }` with `a.id < b.id`
 * ordered by `a.id` then `b.id`. The grid is rebuilt from the given bodies on each call, and the
 * broadphase does no distance or shape test.
 */
export function findCandidatePairs(bodies, cellSize = HASH_CELL_SIZE) {
  const cells = new Map();
  for (const body of bodies) {
    const bounds = bodyBounds(body);
    const minCellX = Math.floor(bounds.minX / cellSize);
    const maxCellX = Math.floor(bounds.maxX / cellSize);
    const minCellY = Math.floor(bounds.minY / cellSize);
    const maxCellY = Math.floor(bounds.maxY / cellSize);
    for (let cellX = minCellX; cellX <= maxCellX; cellX += 1) {
      for (let cellY = minCellY; cellY <= maxCellY; cellY += 1) {
        const key = `${cellX},${cellY}`;
        const bucket = cells.get(key);
        if (bucket === undefined) cells.set(key, [body]);
        else bucket.push(body);
      }
    }
  }
  const pairs = new Map();
  for (const bucket of cells.values()) {
    for (let i = 0; i < bucket.length; i += 1) {
      for (let j = i + 1; j < bucket.length; j += 1) {
        let a = bucket[i];
        let b = bucket[j];
        if (a.id > b.id) {
          const swap = a;
          a = b;
          b = swap;
        }
        pairs.set(`${a.id}:${b.id}`, { a, b });
      }
    }
  }
  return [...pairs.values()].sort((left, right) => {
    if (left.a.id !== right.a.id) return left.a.id - right.a.id;
    return left.b.id - right.b.id;
  });
}
