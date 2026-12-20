// Uniform-grid spatial hash yielding candidate collision pairs.
import { bodyOutline } from "./bodies.js";

/**
 * Build a fresh uniform-grid spatial hash over `bodies` with square cells of side `cellSize` and
 * return every unordered pair of distinct bodies whose world outlines share at least one cell.
 * Every pair is `{ a, b }` with `a.id < b.id`, a pair appears once, and the array sorts by `a.id`
 * then `b.id`. Bodies are placed by the cells their axis-aligned outline box covers. The hash
 * lives only for the call.
 */
export function candidatePairs(bodies, cellSize) {
  const cells = new Map();
  for (const body of bodies) {
    const outline = bodyOutline(body);
    let minX;
    let maxX;
    let minY;
    let maxY;
    if (outline.kind === "circle") {
      minX = outline.center.x - outline.radius;
      maxX = outline.center.x + outline.radius;
      minY = outline.center.y - outline.radius;
      maxY = outline.center.y + outline.radius;
    } else {
      minX = Infinity;
      maxX = -Infinity;
      minY = Infinity;
      maxY = -Infinity;
      for (const point of outline.points) {
        if (point.x < minX) minX = point.x;
        if (point.x > maxX) maxX = point.x;
        if (point.y < minY) minY = point.y;
        if (point.y > maxY) maxY = point.y;
      }
    }
    const firstCellX = Math.floor(minX / cellSize);
    const lastCellX = Math.floor(maxX / cellSize);
    const firstCellY = Math.floor(minY / cellSize);
    const lastCellY = Math.floor(maxY / cellSize);
    for (let cellY = firstCellY; cellY <= lastCellY; cellY += 1) {
      for (let cellX = firstCellX; cellX <= lastCellX; cellX += 1) {
        const key = `${cellX},${cellY}`;
        let members = cells.get(key);
        if (members === undefined) {
          members = [];
          cells.set(key, members);
        }
        members.push(body);
      }
    }
  }
  const pairs = new Map();
  for (const members of cells.values()) {
    for (let first = 0; first < members.length; first += 1) {
      for (let second = first + 1; second < members.length; second += 1) {
        let a = members[first];
        let b = members[second];
        if (a.id === b.id) continue;
        if (a.id > b.id) {
          const swap = a;
          a = b;
          b = swap;
        }
        pairs.set(`${a.id}:${b.id}`, { a, b });
      }
    }
  }
  return [...pairs.values()].sort((left, right) => left.a.id - right.a.id || left.b.id - right.b.id);
}
