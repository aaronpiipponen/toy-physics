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

/** Move every body inside the world bounds so its center lies between its radius and the world width or height minus its radius on each axis. Bodies already inside keep their position and velocity. */
export function fitBodiesInWorld(world) {
  for (const body of world.bodies) {
    body.position.x = Math.min(world.width - body.radius, Math.max(body.radius, body.position.x));
    body.position.y = Math.min(world.height - body.radius, Math.max(body.radius, body.position.y));
  }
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
}
