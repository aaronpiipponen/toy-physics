// Spatial hash broadphase over body outline bounds.
import { bodyOutline, outlineBounds } from "./bodies.js";

/** Width and height in world pixels of one spatial hash cell. */
export const CELL_SIZE = 48;

/**
 * Rebuild the spatial hash from the body outlines, replace `world.candidatePairs` and return it. Each
 * body enters every cell its axis-aligned outline bounds overlap. Every unordered pair of distinct
 * bodies sharing a cell appears once as `{ a, b }` with `a.id < b.id`, sorted by `a.id` then `b.id`.
 */
export function rebuildSpatialHash(world) {
  const cells = new Map();
  for (const body of world.bodies) {
    const bounds = outlineBounds(bodyOutline(body));
    const minCellX = Math.floor(bounds.minX / CELL_SIZE);
    const maxCellX = Math.floor(bounds.maxX / CELL_SIZE);
    const minCellY = Math.floor(bounds.minY / CELL_SIZE);
    const maxCellY = Math.floor(bounds.maxY / CELL_SIZE);
    for (let cellY = minCellY; cellY <= maxCellY; cellY += 1) {
      for (let cellX = minCellX; cellX <= maxCellX; cellX += 1) {
        const key = `${cellX},${cellY}`;
        let cell = cells.get(key);
        if (cell === undefined) {
          cell = [];
          cells.set(key, cell);
        }
        cell.push(body);
      }
    }
  }
  const pairs = new Map();
  for (const cell of cells.values()) {
    for (let i = 0; i < cell.length; i += 1) {
      for (let j = i + 1; j < cell.length; j += 1) {
        const a = cell[i].id < cell[j].id ? cell[i] : cell[j];
        const b = cell[i].id < cell[j].id ? cell[j] : cell[i];
        pairs.set(`${a.id}:${b.id}`, { a, b });
      }
    }
  }
  const candidatePairs = [...pairs.values()].sort(
    (left, right) => left.a.id - right.a.id || left.b.id - right.b.id,
  );
  world.candidatePairs = candidatePairs;
  return candidatePairs;
}
