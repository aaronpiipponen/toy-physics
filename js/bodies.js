// Rigid circle and convex polygon bodies, materials, outlines, bounds, sleeping and integration for the world.

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color, friction coefficient and restitution coefficient. */
export const MATERIALS = {
  default: { color: "#ececf2", friction: 0.4, restitution: 0.2 },
  wood: { color: "#b08968", friction: 0.5, restitution: 0.1 },
  stone: { color: "#8d99ae", friction: 0.8, restitution: 0 },
  rubber: { color: "#e5383b", friction: 0.9, restitution: 0.8 },
};

/** Linear speed in world pixels per second above which a body counts as moving. */
const SLEEP_SPEED = 8;

/** Angular speed in radians per second above which a body counts as moving. */
const SLEEP_SPIN = 0.5;

/** Rest time in seconds after which a body below the sleep thresholds sleeps. */
const SLEEP_TIME = 0.5;

/**
 * Append one rigid circle with zero velocity and angular velocity, a fresh world id, an awake state
 * and a zero rest timer to the world and return it. Mass is density times the disc area and inertia
 * is one half times mass times radius squared. Density and material default to 1 and "default". A
 * material name that is not an own key of the material table throws.
 */
export function makeFallingCircle(world, position, radius, density = 1, material = "default") {
  if (!Object.hasOwn(MATERIALS, material)) throw new Error(`unknown material: ${material}`);
  const mass = Math.PI * radius * radius * density;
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
    restTimer: 0,
  };
  world.bodies.push(body);
  return body;
}

/**
 * Append one convex polygon rigid body with zero velocity and angular velocity, a fresh world id, an
 * awake state and a zero rest timer to the world and return it. `vertices` are the polygon's corners
 * in order as offsets from `position`, the body's center of rotation, so the polygon is convex with
 * at least three vertices. Mass is density times polygon area and inertia is density times the
 * second moment about `position`. Density and material default to 1 and "default". A material name
 * that is not an own key of the material table throws.
 */
export function makeConvexPolygon(world, position, vertices, density = 1, material = "default") {
  if (!Object.hasOwn(MATERIALS, material)) throw new Error(`unknown material: ${material}`);
  let twiceArea = 0;
  let momentSum = 0;
  for (let index = 0; index < vertices.length; index += 1) {
    const a = vertices[index];
    const b = vertices[(index + 1) % vertices.length];
    const cross = a.x * b.y - a.y * b.x;
    twiceArea += cross;
    momentSum +=
      cross *
      (a.x * a.x + a.x * b.x + b.x * b.x + a.y * a.y + a.y * b.y + b.y * b.y);
  }
  const mass = (density * Math.abs(twiceArea)) / 2;
  const inertia = (density * Math.abs(momentSum)) / 12;
  const body = {
    id: world.nextId++,
    kind: "polygon",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    vertices: vertices.map((point) => ({ x: point.x, y: point.y })),
    density,
    material,
    mass,
    inertia,
    sleeping: false,
    restTimer: 0,
  };
  world.bodies.push(body);
  return body;
}

/**
 * Return a body's collision outline in world space: `{ kind: "circle", center, radius }` for a
 * circle, or `{ kind: "polygon", points }` for a polygon whose local vertices are rotated by `angle`
 * around `position` into world space. Throws on a body kind it does not know.
 */
export function bodyOutline(body) {
  if (body.kind === "circle") {
    return { kind: "circle", center: { x: body.position.x, y: body.position.y }, radius: body.radius };
  }
  if (body.kind === "polygon") {
    const cos = Math.cos(body.angle);
    const sin = Math.sin(body.angle);
    const points = body.vertices.map((vertex) => ({
      x: body.position.x + vertex.x * cos - vertex.y * sin,
      y: body.position.y + vertex.x * sin + vertex.y * cos,
    }));
    return { kind: "polygon", points };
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

/** Wake a body and reset its rest timer to zero. */
export function wakeBody(body) {
  body.sleeping = false;
  body.restTimer = 0;
}

/**
 * Return whether a body moves above the sleep thresholds: linear speed over SLEEP_SPEED in world
 * pixels per second or absolute angular speed over SLEEP_SPIN in radians per second.
 */
export function isBodyMoving(body) {
  return (
    Math.hypot(body.velocity.x, body.velocity.y) > SLEEP_SPEED ||
    Math.abs(body.angularVelocity) > SLEEP_SPIN
  );
}

/**
 * Integrate every rigid body for one substep under world gravity and damping. A grabbed body wakes
 * even when sleeping and resets its rest timer. A moving body resets its rest timer. A body below
 * the sleep thresholds for SLEEP_TIME seconds sleeps with its velocity and angular velocity zero
 * and skips integration. Every held or awake body applies damping and gravity to velocity, angular
 * damping to angular velocity, and advances position and angle.
 */
export function stepRigidBodies(world, dt) {
  for (const body of world.bodies) {
    const held = world.grab !== null && world.grab.target === body;
    if (held) {
      body.sleeping = false;
      body.restTimer = 0;
    } else if (body.sleeping) {
      continue;
    } else if (isBodyMoving(body)) {
      body.restTimer = 0;
    } else {
      body.restTimer += dt;
      if (body.restTimer >= SLEEP_TIME) {
        body.sleeping = true;
        body.velocity.x = 0;
        body.velocity.y = 0;
        body.angularVelocity = 0;
        continue;
      }
    }
    body.velocity.x *= world.settings.damping;
    body.velocity.y = body.velocity.y * world.settings.damping + world.settings.gravityY * dt;
    body.angularVelocity *= world.settings.damping;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
  }
}
