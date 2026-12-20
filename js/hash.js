// Spatial hash broadphase for rigid bodies.
import { bodyBounds } from "./bodies.js";

// Cell width and height in world units.
const CELL_SIZE = 64;

function cellRange(bounds) {
  return {
    minCx: Math.floor(bounds.minX / CELL_SIZE),
    maxCx: Math.floor(bounds.maxX / CELL_SIZE),
    minCy: Math.floor(bounds.minY / CELL_SIZE),
    maxCy: Math.floor(bounds.maxY / CELL_SIZE),
  };
}

/**
 * Rebuild a spatial hash over the bodies and return the candidate pairs. Each body is indexed in
 * every cell its bounds overlap, and each pair appears once with `a` earlier than `b` in the input
 * order. The result is deterministic for one input order and no hash is kept between calls.
 */
export function candidatePairs(bodies) {
  const cells = new Map();
  for (let index = 0; index < bodies.length; index += 1) {
    const range = cellRange(bodyBounds(bodies[index]));
    for (let cx = range.minCx; cx <= range.maxCx; cx += 1) {
      for (let cy = range.minCy; cy <= range.maxCy; cy += 1) {
        const key = `${cx},${cy}`;
        const list = cells.get(key);
        if (list === undefined) cells.set(key, [index]);
        else list.push(index);
      }
    }
  }
  const pairs = [];
  const emitted = new Set();
  for (let i = 0; i < bodies.length; i += 1) {
    const range = cellRange(bodyBounds(bodies[i]));
    for (let cx = range.minCx; cx <= range.maxCx; cx += 1) {
      for (let cy = range.minCy; cy <= range.maxCy; cy += 1) {
        const list = cells.get(`${cx},${cy}`);
        for (const j of list) {
          if (j <= i) continue;
          const key = `${i}:${j}`;
          if (emitted.has(key)) continue;
          emitted.add(key);
          pairs.push({ a: bodies[i], b: bodies[j] });
        }
      }
    }
  }
  return pairs;
}
