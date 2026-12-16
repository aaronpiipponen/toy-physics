// Spatial hash candidate pairs for rigid bodies in the world.

const CELL_SIZE = 64;

/** Return deduplicated candidate body pairs from a hash of current body positions, sorted by body index. */
export function candidatePairs(world) {
  const cells = new Map();
  for (let index = 0; index < world.bodies.length; index += 1) {
    const body = world.bodies[index];
    const minCellX = Math.floor((body.position.x - body.boundingRadius) / CELL_SIZE);
    const maxCellX = Math.floor((body.position.x + body.boundingRadius) / CELL_SIZE);
    const minCellY = Math.floor((body.position.y - body.boundingRadius) / CELL_SIZE);
    const maxCellY = Math.floor((body.position.y + body.boundingRadius) / CELL_SIZE);
    for (let cellX = minCellX; cellX <= maxCellX; cellX += 1) {
      for (let cellY = minCellY; cellY <= maxCellY; cellY += 1) {
        const key = `${cellX},${cellY}`;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(index);
      }
    }
  }
  const seen = new Set();
  const pairs = [];
  for (const indices of cells.values()) {
    for (let first = 0; first < indices.length; first += 1) {
      for (let second = first + 1; second < indices.length; second += 1) {
        const aIndex = indices[first];
        const bIndex = indices[second];
        const key = `${aIndex},${bIndex}`;
        if (seen.has(key)) continue;
        seen.add(key);
        pairs.push([world.bodies[aIndex], world.bodies[bIndex]]);
      }
    }
  }
  // Sort the pairs by body index.
  const indexOf = new Map(world.bodies.map((body, index) => [body, index]));
  pairs.sort((left, right) => {
    const leftFirst = indexOf.get(left[0]);
    const rightFirst = indexOf.get(right[0]);
    if (leftFirst !== rightFirst) return leftFirst - rightFirst;
    return indexOf.get(left[1]) - indexOf.get(right[1]);
  });
  return pairs;
}
