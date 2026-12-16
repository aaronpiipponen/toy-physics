// Falling circle bodies with a floor bounce for the world.

/** Append one falling circle with zero velocity to the world and return it. */
export function makeFallingCircle(world, position, radius) {
  const body = { kind: "circle", position: { x: position.x, y: position.y }, velocity: { x: 0, y: 0 }, radius };
  world.bodies.push(body);
  return body;
}

/** Resolve overlapping circle pairs by equal positional separation and approach velocity removal. */
function resolveCirclePairs(world) {
  if (world.bodies.length < 2) return;
  // Pairs share the separation equally because a body carries no mass.
  let maxRadius = 0;
  for (const body of world.bodies) {
    if (body.radius > maxRadius) maxRadius = body.radius;
  }
  const cellSize = maxRadius * 2;
  const cells = new Map();
  for (let index = 0; index < world.bodies.length; index += 1) {
    const body = world.bodies[index];
    const cellX = Math.floor(body.position.x / cellSize);
    const cellY = Math.floor(body.position.y / cellSize);
    const key = `${cellX},${cellY}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(index);
  }
  for (let i = 0; i < world.bodies.length; i += 1) {
    const bi = world.bodies[i];
    const cellX = Math.floor(bi.position.x / cellSize);
    const cellY = Math.floor(bi.position.y / cellSize);
    for (let offsetY = -1; offsetY <= 1; offsetY += 1) {
      for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
        const cell = cells.get(`${cellX + offsetX},${cellY + offsetY}`);
        if (!cell) continue;
        for (const j of cell) {
          if (j <= i) continue;
          const bj = world.bodies[j];
          const dx = bj.position.x - bi.position.x;
          const dy = bj.position.y - bi.position.y;
          const minDist = bi.radius + bj.radius;
          const distSq = dx * dx + dy * dy;
          if (distSq >= minDist * minDist) continue;
          let nx;
          let ny;
          let dist;
          if (distSq === 0) {
            nx = 1;
            ny = 0;
            dist = 0;
          } else {
            dist = Math.sqrt(distSq);
            nx = dx / dist;
            ny = dy / dist;
          }
          const overlap = minDist - dist;
          bi.position.x -= (nx * overlap) / 2;
          bi.position.y -= (ny * overlap) / 2;
          bj.position.x += (nx * overlap) / 2;
          bj.position.y += (ny * overlap) / 2;
          const approach = (bj.velocity.x - bi.velocity.x) * nx + (bj.velocity.y - bi.velocity.y) * ny;
          if (approach < 0) {
            bi.velocity.x += (nx * approach) / 2;
            bi.velocity.y += (ny * approach) / 2;
            bj.velocity.x -= (nx * approach) / 2;
            bj.velocity.y -= (ny * approach) / 2;
          }
        }
      }
    }
  }
}

/** Apply gravity to falling circles for one step, resolve circle pairs, and bounce them on the floor. */
export function stepFallingBodies(world, dt) {
  for (const body of world.bodies) {
    body.velocity.y += world.settings.gravityY * dt;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    if (body.position.y + body.radius > world.height) {
      body.position.y = world.height - body.radius;
      body.velocity.y = -body.velocity.y * 0.5;
      if (Math.abs(body.velocity.y) < 1) body.velocity.y = 0;
    }
  }
  for (let pass = 0; pass < 4; pass += 1) resolveCirclePairs(world);
}
