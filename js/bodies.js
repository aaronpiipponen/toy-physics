// Rigid bodies (circles and polygons), their materials, bounds and floor contact for the world.

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color. */
export const MATERIALS = { default: { color: "#ececf2" } };

/** Coefficient of friction between a body and the floor. */
const FLOOR_FRICTION = 0.4;

/** Fraction of the normal speed a body keeps when it hits the floor. */
const FLOOR_RESTITUTION = 0.2;

/**
 * Append one rigid circle with zero velocity, zero angle and a fresh world id to the world and
 * return it. Mass is the density times the disc area and inertia is one half of mass times radius
 * squared. Density and material default to 1 and "default". An unknown material throws.
 */
export function makeFallingCircle(world, position, radius, density = 1, material = "default") {
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  const mass = density * Math.PI * radius * radius;
  const body = {
    id: world.nextId++,
    kind: "circle",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    radius,
    density,
    material,
    mass,
    inertia: 0.5 * mass * radius * radius,
    sleeping: false,
  };
  world.bodies.push(body);
  return body;
}

/**
 * Append one rigid convex polygon with zero velocity, zero angle and a fresh world id to the world
 * and return it. Vertices are local offsets around their centroid in clockwise canvas order, and
 * mass and inertia follow the polygon area and density. Density and material default to 1 and
 * "default". An unknown material throws.
 */
export function makePolygon(world, position, vertices, density = 1, material = "default") {
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  const copied = vertices.map((vertex) => ({ x: vertex.x, y: vertex.y }));
  let doubleArea = 0;
  let inertiaSum = 0;
  for (let index = 0; index < copied.length; index += 1) {
    const current = copied[index];
    const next = copied[(index + 1) % copied.length];
    const cross = current.x * next.y - next.x * current.y;
    doubleArea += cross;
    inertiaSum +=
      cross *
      (current.x * current.x +
        current.x * next.x +
        next.x * next.x +
        current.y * current.y +
        current.y * next.y +
        next.y * next.y);
  }
  const area = 0.5 * doubleArea;
  const mass = density * area;
  const body = {
    id: world.nextId++,
    kind: "polygon",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    vertices: copied,
    density,
    material,
    mass,
    inertia: (density / 12) * inertiaSum,
    sleeping: false,
  };
  world.bodies.push(body);
  return body;
}

/**
 * Return a body's collision outline in world space: `{ kind: "circle", center, radius }` for a circle
 * and `{ kind: "polygon", points }` for a polygon. Throws on a body kind it does not know.
 */
export function bodyOutline(body) {
  if (body.kind === "circle") {
    return { kind: "circle", center: { x: body.position.x, y: body.position.y }, radius: body.radius };
  }
  if (body.kind === "polygon") {
    const cos = Math.cos(body.angle);
    const sin = Math.sin(body.angle);
    const points = body.vertices.map((vertex) => ({
      x: body.position.x + cos * vertex.x - sin * vertex.y,
      y: body.position.y + sin * vertex.x + cos * vertex.y,
    }));
    return { kind: "polygon", points };
  }
  throw new Error(`no outline for body kind ${body.kind}`);
}

/** Return a body's world-space axis-aligned bounds as `{ minX, maxX, minY, maxY }`. */
export function bodyBounds(body) {
  const outline = bodyOutline(body);
  if (outline.kind === "circle") {
    return {
      minX: outline.center.x - outline.radius,
      maxX: outline.center.x + outline.radius,
      minY: outline.center.y - outline.radius,
      maxY: outline.center.y + outline.radius,
    };
  }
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

/** Wake a body so it integrates again. */
export function wakeBody(body) {
  body.sleeping = false;
}

/**
 * Apply gravity and damping to rigid bodies for one substep, advance each position and angle, and
 * resolve the floor contact of each body with friction and restitution.
 */
export function stepRigidBodies(world, dt) {
  const { gravityY, damping } = world.settings;
  for (const body of world.bodies) {
    body.velocity.x *= damping;
    body.velocity.y = body.velocity.y * damping + gravityY * dt;
    body.angularVelocity *= damping;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
    const maxY = bodyBounds(body).maxY;
    if (maxY > world.height) {
      body.position.y -= maxY - world.height;
      if (body.velocity.y > 0) {
        body.velocity.y = -body.velocity.y * FLOOR_RESTITUTION;
        if (Math.abs(body.velocity.y) < 1) body.velocity.y = 0;
      }
      body.velocity.x *= 1 - FLOOR_FRICTION;
      body.angularVelocity *= 1 - FLOOR_FRICTION;
    }
  }
}
