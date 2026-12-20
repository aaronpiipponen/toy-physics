// Rigid bodies, their shapes, outlines and bounds, floor contact and the one body step.

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color. */
export const MATERIALS = { default: { color: "#ececf2" } };

/** Friction coefficient of a rigid body's contact with the floor. */
export const FLOOR_FRICTION = 0.4;

/** Restitution of a rigid body's contact with the floor. */
export const FLOOR_RESTITUTION = 0.2;

// Vertical speeds under this threshold stop bouncing so a floor contact comes to rest.
const REST_SPEED = 1;

/**
 * Append one rigid circle to the world and return it. The circle has zero velocity and angular
 * velocity, a fresh world id, mass from its area and density, disc inertia and an awake state.
 * Density and material default to 1 and "default". An unknown material throws.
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
 * Append one convex polygon body to the world and return it. The input points are local offsets
 * relative to the body position, ordered around the polygon boundary. The body has zero velocity
 * and angular velocity, a fresh world id, mass from its area and density, polygon inertia and an
 * awake state. Density and material default to 1 and "default". An unknown material, fewer than
 * three points or zero enclosed area throws.
 */
export function makePolygon(world, position, points, density = 1, material = "default") {
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  if (points.length < 3) throw new Error("a polygon needs at least three points");
  const local = points.map((point) => ({ x: point.x, y: point.y }));
  let doubledArea = 0;
  let inertiaTerm = 0;
  for (let index = 0; index < local.length; index += 1) {
    const current = local[index];
    const next = local[(index + 1) % local.length];
    const cross = current.x * next.y - next.x * current.y;
    const term =
      current.x * current.x +
      current.x * next.x +
      next.x * next.x +
      current.y * current.y +
      current.y * next.y +
      next.y * next.y;
    doubledArea += cross;
    inertiaTerm += cross * term;
  }
  if (doubledArea === 0) throw new Error("a polygon needs nonzero enclosed area");
  const mass = (density * Math.abs(doubledArea)) / 2;
  const inertia = (density / 12) * Math.abs(inertiaTerm);
  const body = {
    id: world.nextId++,
    kind: "polygon",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    points: local,
    density,
    material,
    mass,
    inertia,
    sleeping: false,
  };
  world.bodies.push(body);
  return body;
}

/**
 * Return a body's collision outline in world space. A circle is
 * `{ kind: "circle", center, radius }` and a polygon is `{ kind: "polygon", points }` with the
 * local points rotated by the body angle about its position. Throws on a body kind it does not
 * know.
 */
export function bodyOutline(body) {
  if (body.kind === "circle") {
    return { kind: "circle", center: { x: body.position.x, y: body.position.y }, radius: body.radius };
  }
  if (body.kind === "polygon") {
    const cos = Math.cos(body.angle);
    const sin = Math.sin(body.angle);
    const points = body.points.map((point) => ({
      x: body.position.x + point.x * cos - point.y * sin,
      y: body.position.y + point.x * sin + point.y * cos,
    }));
    return { kind: "polygon", points };
  }
  throw new Error(`no outline for body kind ${body.kind}`);
}

/** Return a body's axis-aligned collision bounds in world space as `{ minX, minY, maxX, maxY }`. */
export function bodyBounds(body) {
  const outline = bodyOutline(body);
  if (outline.kind === "circle") {
    return {
      minX: outline.center.x - outline.radius,
      minY: outline.center.y - outline.radius,
      maxX: outline.center.x + outline.radius,
      maxY: outline.center.y + outline.radius,
    };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const point of outline.points) {
    if (point.x < minX) minX = point.x;
    if (point.y < minY) minY = point.y;
    if (point.x > maxX) maxX = point.x;
    if (point.y > maxY) maxY = point.y;
  }
  return { minX, minY, maxX, maxY };
}

/** Clear a body's sleeping flag so it is awake. */
export function wakeBody(body) {
  body.sleeping = false;
}

/**
 * Advance every rigid body for one substep: apply the world's gravity and damping, integrate
 * position and angle, and resolve contact with the floor by shape bounds at FLOOR_FRICTION and
 * FLOOR_RESTITUTION.
 */
export function stepRigidBodies(world, dt) {
  const damping = world.settings.damping;
  for (const body of world.bodies) {
    body.velocity.y += world.settings.gravityY * dt;
    body.velocity.x *= damping;
    body.velocity.y *= damping;
    body.angularVelocity *= damping;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
    const bounds = bodyBounds(body);
    if (bounds.maxY > world.height) {
      body.position.y -= bounds.maxY - world.height;
      if (body.velocity.y > 0) {
        body.velocity.y = -body.velocity.y * FLOOR_RESTITUTION;
        if (Math.abs(body.velocity.y) < REST_SPEED) body.velocity.y = 0;
      }
      // Floor friction scales the tangential velocity and spin while the body touches the floor.
      body.velocity.x *= 1 - FLOOR_FRICTION;
      body.angularVelocity *= 1 - FLOOR_FRICTION;
    }
  }
}
