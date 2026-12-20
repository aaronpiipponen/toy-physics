// Rigid circle and convex polygon bodies, their mass and inertia, and their floor contact for the world.
import { candidatePairs } from "./spatialHash.js";
import { contactBetween } from "./sat.js";

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color. */
export const MATERIALS = { default: { color: "#ececf2" } };

/** Friction coefficient and restitution of a rigid body's contact with the floor. */
const FLOOR_FRICTION = 0.4;
const FLOOR_RESTITUTION = 0.2;

/** Minimum upward speed a floor bounce keeps. */
const REST_SPEED = 1;

/** Vertices within this vertical distance of the lowest support share the floor contact. */
const FLOOR_SUPPORT_EPSILON = 1e-6;

/**
 * Append one rigid circle with zero velocity, zero angle, zero angular velocity, a fresh world id
 * and an awake state to the world and return it. Mass is density times the disc area and inertia is
 * half the mass times the radius squared. Density and material default to 1 and "default". An
 * unknown material throws.
 */
export function makeFallingCircle(world, position, radius, density = 1, material = "default") {
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  const mass = density * Math.PI * radius * radius;
  const inertia = 0.5 * mass * radius * radius;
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
    inertia,
    sleeping: false,
  };
  world.bodies.push(body);
  return body;
}

/**
 * Append one rigid convex polygon with zero velocity, zero angle, zero angular velocity, a fresh
 * world id and an awake state to the world and return it. Points are local vertices relative to
 * position and may arrive in either winding. The stored vertices are recentered on the polygon
 * centroid in positive winding. Mass is density times the polygon area and inertia is the
 * density-weighted polygon formula. Density and material default to 1 and "default". An unknown
 * material, fewer than three points, zero signed area or a vertex set that is not strictly convex
 * throws.
 */
export function makePolygon(world, position, points, density = 1, material = "default") {
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  if (points.length < 3) throw new Error("a polygon needs at least three points");
  const vertices = points.map((point) => ({ x: point.x, y: point.y }));
  let area2 = 0;
  for (let index = 0; index < vertices.length; index += 1) {
    const current = vertices[index];
    const next = vertices[(index + 1) % vertices.length];
    area2 += current.x * next.y - next.x * current.y;
  }
  if (area2 === 0) throw new Error("a polygon needs nonzero signed area");
  if (area2 < 0) {
    vertices.reverse();
    area2 = -area2;
  }
  for (let index = 0; index < vertices.length; index += 1) {
    const previous = vertices[(index + vertices.length - 1) % vertices.length];
    const current = vertices[index];
    const next = vertices[(index + 1) % vertices.length];
    const edgeX = current.x - previous.x;
    const edgeY = current.y - previous.y;
    const nextX = next.x - current.x;
    const nextY = next.y - current.y;
    if (edgeX * nextY - edgeY * nextX <= 0) {
      throw new Error("a polygon must be strictly convex");
    }
  }
  let centroidX = 0;
  let centroidY = 0;
  for (let index = 0; index < vertices.length; index += 1) {
    const current = vertices[index];
    const next = vertices[(index + 1) % vertices.length];
    const cross = current.x * next.y - next.x * current.y;
    centroidX += (current.x + next.x) * cross;
    centroidY += (current.y + next.y) * cross;
  }
  centroidX /= 3 * area2;
  centroidY /= 3 * area2;
  const recentered = vertices.map((vertex) => ({
    x: vertex.x - centroidX,
    y: vertex.y - centroidY,
  }));
  let inertiaSum = 0;
  for (let index = 0; index < recentered.length; index += 1) {
    const current = recentered[index];
    const next = recentered[(index + 1) % recentered.length];
    const cross = current.x * next.y - next.x * current.y;
    inertiaSum +=
      cross *
      (current.x * current.x +
        current.x * next.x +
        next.x * next.x +
        current.y * current.y +
        current.y * next.y +
        next.y * next.y);
  }
  const mass = (density * area2) / 2;
  const inertia = (density / 12) * inertiaSum;
  const body = {
    id: world.nextId++,
    kind: "polygon",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    vertices: recentered,
    density,
    material,
    mass,
    inertia,
    sleeping: false,
  };
  world.bodies.push(body);
  return body;
}

/** Return a body's collision outline in world space: `{ kind: "circle", center, radius }` for a circle or `{ kind: "polygon", points }` with points rotated by the body angle for a polygon. Throws on an unknown body kind. */
export function bodyOutline(body) {
  if (body.kind === "circle") {
    return { kind: "circle", center: { x: body.position.x, y: body.position.y }, radius: body.radius };
  }
  if (body.kind === "polygon") {
    const cos = Math.cos(body.angle);
    const sin = Math.sin(body.angle);
    return {
      kind: "polygon",
      points: body.vertices.map((vertex) => ({
        x: body.position.x + vertex.x * cos - vertex.y * sin,
        y: body.position.y + vertex.x * sin + vertex.y * cos,
      })),
    };
  }
  throw new Error(`no outline for body kind ${body.kind}`);
}

/**
 * Return a body's world-space axis-aligned bounds `{ minX, minY, maxX, maxY }` derived from its
 * outline: the circle center plus or minus its radius, or the coordinate extremes of the polygon
 * points.
 */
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
  if (outline.kind === "polygon") {
    let minX = outline.points[0].x;
    let minY = outline.points[0].y;
    let maxX = outline.points[0].x;
    let maxY = outline.points[0].y;
    for (let index = 1; index < outline.points.length; index += 1) {
      const point = outline.points[index];
      if (point.x < minX) minX = point.x;
      if (point.y < minY) minY = point.y;
      if (point.x > maxX) maxX = point.x;
      if (point.y > maxY) maxY = point.y;
    }
    return { minX, minY, maxX, maxY };
  }
  throw new Error(`no bounds for outline kind ${outline.kind}`);
}

/** Wake a body so it integrates again. */
export function wakeBody(body) {
  body.sleeping = false;
}

/**
 * Return the world-space support point of a body's outline against the floor. A flat polygon
 * bottom edge contacts the floor at the average of its lowest vertices.
 */
function floorSupportPoint(body) {
  const outline = bodyOutline(body);
  if (outline.kind === "circle") {
    return { x: outline.center.x, y: outline.center.y + outline.radius };
  }
  let maxY = -Infinity;
  for (const point of outline.points) {
    if (point.y > maxY) maxY = point.y;
  }
  let sumX = 0;
  let count = 0;
  for (const point of outline.points) {
    if (maxY - point.y <= FLOOR_SUPPORT_EPSILON) {
      sumX += point.x;
      count += 1;
    }
  }
  return { x: sumX / count, y: maxY };
}

/**
 * Resolve a rigid body's contact with the floor at its lowest support point. A body whose support
 * reaches the floor is placed on it. The contact point's normal velocity bounces with the floor
 * restitution when the reflected upward speed reaches the rest speed, and stops otherwise. The
 * normal and tangential contact impulses act at the contact offset, with friction bounded by the
 * Coulomb limit, and change the body's linear and angular velocity together.
 */
function resolveFloorContact(world, body) {
  const support = floorSupportPoint(body);
  const r = { x: support.x - body.position.x, y: support.y - body.position.y };
  if (support.y < world.height) return;
  body.position.y -= support.y - world.height;
  const downward = body.velocity.y + body.angularVelocity * r.x;
  if (downward <= 0) return;
  const reflected = FLOOR_RESTITUTION * downward;
  const bounce = reflected >= REST_SPEED ? reflected : 0;
  const normalImpulse = (downward + bounce) / (1 / body.mass + (r.x * r.x) / body.inertia);
  const contactVelocityX = body.velocity.x - body.angularVelocity * r.y;
  const maxFriction = FLOOR_FRICTION * normalImpulse;
  const tangentialEffectiveMass = 1 / (1 / body.mass + (r.y * r.y) / body.inertia);
  const friction = Math.max(
    -maxFriction,
    Math.min(maxFriction, -tangentialEffectiveMass * contactVelocityX),
  );
  body.velocity.x += friction / body.mass;
  body.velocity.y -= normalImpulse / body.mass;
  body.angularVelocity += (r.x * -normalImpulse - r.y * friction) / body.inertia;
}

/**
 * Clamp a rigid body inside the world side walls by its world-space bounds, reflecting its
 * horizontal velocity at a wall.
 */
function resolveSideWalls(world, body) {
  const bounds = bodyBounds(body);
  if (bounds.minX < 0) {
    body.position.x -= bounds.minX;
    body.velocity.x = Math.abs(body.velocity.x);
  } else if (bounds.maxX > world.width) {
    body.position.x -= bounds.maxX - world.width;
    body.velocity.x = -Math.abs(body.velocity.x);
  }
}

/**
 * Integrate every rigid body for one substep under gravity and damping, resolve its floor and
 * side-wall contact, and rebuild `world.contacts` from the spatial hash candidate pairs and their
 * separating axis contacts.
 */
export function stepRigidBodies(world, dt) {
  const damping = world.settings.damping;
  for (const body of world.bodies) {
    body.velocity.x *= damping;
    body.velocity.y *= damping;
    body.angularVelocity *= damping;
    body.velocity.y += world.settings.gravityY * dt;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
    resolveFloorContact(world, body);
    resolveSideWalls(world, body);
  }
  const outlines = new Map();
  for (const body of world.bodies) outlines.set(body.id, bodyOutline(body));
  const contacts = [];
  for (const [a, b] of candidatePairs(world.bodies, bodyBounds)) {
    const contact = contactBetween(outlines.get(a.id), outlines.get(b.id));
    if (contact !== null) {
      contacts.push({
        a,
        b,
        normal: contact.normal,
        penetration: contact.penetration,
        points: contact.points,
      });
    }
  }
  world.contacts = contacts;
}
