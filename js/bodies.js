// Rigid bodies (circles and polygons), their materials, bounds, floor contact and sleeping for the world.
import { length } from "./vec2.js";

/** Materials a body may name, keyed by name. Each entry carries a display color, friction and restitution. */
export const MATERIALS = {
  default: { color: "#ececf2", friction: 0.4, restitution: 0.2 },
  rubber: { color: "#e05a5a", friction: 0.9, restitution: 0.6 },
  ice: { color: "#5ac8e0", friction: 0.1, restitution: 0.05 },
};

/**
 * Return the friction and restitution for a contact between two materials as
 * `{ friction, restitution }`. Friction is the geometric mean of the two material frictions and
 * restitution is the larger of the two. Both names are looked up as own entries of `MATERIALS`,
 * and an absent name throws.
 */
export function materialPair(materialA, materialB) {
  if (!Object.hasOwn(MATERIALS, materialA)) throw new Error(`unknown material: ${materialA}`);
  if (!Object.hasOwn(MATERIALS, materialB)) throw new Error(`unknown material: ${materialB}`);
  const first = MATERIALS[materialA];
  const second = MATERIALS[materialB];
  return {
    friction: Math.sqrt(first.friction * second.friction),
    restitution: Math.max(first.restitution, second.restitution),
  };
}

/** Maximum linear speed in world units per second at which a body counts as resting. */
export const SLEEP_LINEAR_SPEED = 2;

/** Maximum angular speed in radians per second at which a body counts as resting. */
export const SLEEP_ANGULAR_SPEED = 0.05;

/** Time in seconds a body is below both sleep speed thresholds before it sleeps. */
export const SLEEP_TIME = 0.5;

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
  if (!Object.hasOwn(MATERIALS, material)) throw new Error(`unknown material: ${material}`);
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
    restTime: 0,
  };
  world.bodies.push(body);
  return body;
}

/**
 * Append one rigid convex polygon with zero velocity, zero angle and a fresh world id to the world
 * and return it. Callers supply convex vertices as local offsets around the body centroid in
 * clockwise canvas order, and the maker copies them unchanged. Mass and inertia follow the signed
 * polygon area and density, so counterclockwise vertices produce negative mass and inertia. Density
 * and material default to 1 and "default". An unknown material throws.
 */
export function makePolygon(world, position, vertices, density = 1, material = "default") {
  if (!Object.hasOwn(MATERIALS, material)) throw new Error(`unknown material: ${material}`);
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
    restTime: 0,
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

/** Wake a body and clear its rest timer. */
export function wakeBody(body) {
  body.sleeping = false;
  body.restTime = 0;
}

/**
 * Advance sleep state for one substep. The grab target is always awake and clears its rest timer.
 * An awake body below both sleep speed thresholds accumulates rest time and sleeps once the time
 * reaches `SLEEP_TIME`, clearing its velocity and angular velocity. An awake body above either
 * threshold resets its rest timer.
 */
export function updateBodySleep(world, dt) {
  for (const body of world.bodies) {
    if (world.grab !== null && world.grab.target === body) {
      body.sleeping = false;
      body.restTime = 0;
      continue;
    }
    if (body.sleeping) continue;
    if (
      length(body.velocity) <= SLEEP_LINEAR_SPEED &&
      Math.abs(body.angularVelocity) <= SLEEP_ANGULAR_SPEED
    ) {
      body.restTime += dt;
      if (body.restTime >= SLEEP_TIME) {
        body.sleeping = true;
        body.velocity.x = 0;
        body.velocity.y = 0;
        body.angularVelocity = 0;
      }
    } else {
      body.restTime = 0;
    }
  }
}

/**
 * Apply gravity and damping to awake rigid bodies for one substep, advance each position and
 * angle, and resolve the floor contact of each body with friction and restitution. Sleeping
 * bodies are skipped.
 */
export function stepRigidBodies(world, dt) {
  const { gravityY, damping } = world.settings;
  for (const body of world.bodies) {
    if (body.sleeping) continue;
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
