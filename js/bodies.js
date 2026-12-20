// Falling circle bodies with outlines, bounds and a floor bounce for the world.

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

/**
 * Return the axis-aligned bounds of an outline as `{ minX, maxX, minY, maxY }`: center ± radius for
 * a circle, the point extremes over `points` for a polygon, and a throw for any other outline kind.
 */
export function outlineBounds(outline) {
  if (outline.kind === "circle") {
    return {
      minX: outline.center.x - outline.radius,
      maxX: outline.center.x + outline.radius,
      minY: outline.center.y - outline.radius,
      maxY: outline.center.y + outline.radius,
    };
  }
  if (outline.kind === "polygon") {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const point of outline.points) {
      if (point.x < minX) minX = point.x;
      if (point.x > maxX) maxX = point.x;
      if (point.y < minY) minY = point.y;
      if (point.y > maxY) maxY = point.y;
    }
    return { minX, maxX, minY, maxY };
  }
  throw new Error(`no bounds for outline kind ${outline.kind}`);
}

/** Wake a body so it integrates again. */
export function wakeBody(body) {
  body.sleeping = false;
}

/** Integrate awake falling circles under gravity, bounce them on the floor and hold sleeping bodies in place. */
export function stepFallingBodies(world, dt) {
  for (const body of world.bodies) {
    if (body.sleeping) continue;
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
