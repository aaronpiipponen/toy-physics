// Falling circle bodies with a floor bounce for the world.

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color. */
export const MATERIALS = { default: { color: "#ececf2" } };

/** Append one falling circle with zero velocity, a fresh world id and an awake state to the world and return it. Density and material default to 1 and "default"; an unknown material throws. */
export function makeFallingCircle(world, position, radius, density = 1, material = "default") {
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  const body = {
    id: world.nextId++,
    kind: "circle",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    radius,
    density,
    material,
    sleeping: false,
  };
  world.bodies.push(body);
  return body;
}

/** Return a body's collision outline in world space: `{ kind: "circle", center, radius }` for a circle. Throws on a body kind it does not know. */
export function bodyOutline(body) {
  if (body.kind === "circle") {
    return { kind: "circle", center: { x: body.position.x, y: body.position.y }, radius: body.radius };
  }
  throw new Error(`no outline for body kind ${body.kind}`);
}

/** Wake a body so it integrates again. */
export function wakeBody(body) {
  body.sleeping = false;
}

/** Apply gravity to falling circles for one step and bounce them on the floor. */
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
  if (world.bodies.length < 2) return;
  const largestRadius = Math.max(...world.bodies.map((body) => body.radius));
  const cellSize = Math.max(2 * largestRadius, 1);
  const cells = new Map();
  world.bodies.forEach((body, index) => {
    const key = `${Math.floor(body.position.x / cellSize)},${Math.floor(body.position.y / cellSize)}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(index);
  });
  for (let aIndex = 0; aIndex < world.bodies.length; aIndex += 1) {
    const a = world.bodies[aIndex];
    const cellX = Math.floor(a.position.x / cellSize);
    const cellY = Math.floor(a.position.y / cellSize);
    for (let neighborX = cellX - 1; neighborX <= cellX + 1; neighborX += 1) {
      for (let neighborY = cellY - 1; neighborY <= cellY + 1; neighborY += 1) {
        const candidates = cells.get(`${neighborX},${neighborY}`) ?? [];
        for (const bIndex of candidates) {
          if (bIndex <= aIndex) continue;
          const b = world.bodies[bIndex];
          let dx = b.position.x - a.position.x;
          let dy = b.position.y - a.position.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          if (distance === 0) {
            dx = 1;
            dy = 0;
            distance = 1;
          }
          const minimumDistance = a.radius + b.radius;
          if (distance < minimumDistance) {
            const overlap = minimumDistance - distance;
            const unitX = dx / distance;
            const unitY = dy / distance;
            a.position.x -= unitX * (overlap / 2);
            a.position.y -= unitY * (overlap / 2);
            b.position.x += unitX * (overlap / 2);
            b.position.y += unitY * (overlap / 2);
          }
        }
      }
    }
  }
}
