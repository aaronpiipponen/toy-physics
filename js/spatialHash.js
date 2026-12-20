// Spatial hash broadphase over body axis-aligned bounds.

/** Width and height in world units of one spatial hash cell. */
export const CELL_SIZE = 64;

/**
 * Return the candidate body pairs whose axis-aligned bounds share a spatial hash cell. The hash
 * is built fresh on each call from the bounds returned by `boundsOf`. Each pair is
 * `[bodyA, bodyB]` with `bodyA.id < bodyB.id`, sorted ascending by `bodyA.id` then `bodyB.id`,
 * with no self pairs or duplicates.
 */
export function candidatePairs(bodies, boundsOf, cellSize = CELL_SIZE) {
  const buckets = new Map();
  for (const body of bodies) {
    const bounds = boundsOf(body);
    const minColumn = Math.floor(bounds.minX / cellSize);
    const maxColumn = Math.floor(bounds.maxX / cellSize);
    const minRow = Math.floor(bounds.minY / cellSize);
    const maxRow = Math.floor(bounds.maxY / cellSize);
    for (let column = minColumn; column <= maxColumn; column += 1) {
      for (let row = minRow; row <= maxRow; row += 1) {
        const key = `${column}:${row}`;
        const bucket = buckets.get(key);
        if (bucket === undefined) {
          buckets.set(key, [body]);
        } else {
          bucket.push(body);
        }
      }
    }
  }
  const seen = new Set();
  const pairs = [];
  for (const bucket of buckets.values()) {
    for (let first = 0; first < bucket.length; first += 1) {
      for (let second = first + 1; second < bucket.length; second += 1) {
        const bodyA = bucket[first];
        const bodyB = bucket[second];
        const a = bodyA.id < bodyB.id ? bodyA : bodyB;
        const b = bodyA.id < bodyB.id ? bodyB : bodyA;
        const key = `${a.id}:${b.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          pairs.push([a, b]);
        }
      }
    }
  }
  pairs.sort((pair, other) => pair[0].id - other[0].id || pair[1].id - other[1].id);
  return pairs;
}
