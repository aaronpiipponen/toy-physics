// Rigid circle and polygon bodies and their step with floor contact and contact detection for the world.
import { candidatePairs } from "./spatial-hash.js";
import { contactBetween } from "./narrowphase.js";

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color. */
export const MATERIALS = { default: { color: "#ececf2" } };

const FLOOR_FRICTION = 0.4;
const FLOOR_RESTITUTION = 0.2;
// Outgoing floor speeds below this stop instead of bouncing.
const REST_SPEED = 1;
// Side length in world units of one spatial hash cell.
const HASH_CELL_SIZE = 64;

/**
 * Append one rigid circle with zero velocity, zero angle and zero angular velocity, a fresh world
 * id and an awake state to the world and return it. Mass is density times pi times radius squared
 * and inertia is one half times mass times radius squared. Density and material default to 1 and
 * "default". An unknown material throws.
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
 * Append one rigid convex polygon with zero velocity, zero angle and zero angular velocity, a fresh
 * world id and an awake state to the world and return it. `vertices` holds local-space boundary
 * points around the body's center of mass, and the caller supplies their convex order. Mass is
 * density times the outline area. Inertia about the origin is density / 12 times the sum over
 * boundary edges of the signed cross product of the edge vertices times the sum of their squared
 * lengths and dot product. Density and material default to 1 and "default". An unknown material or
 * fewer than three vertices throws.
 */
export function makePolygonBody(world, position, vertices, density = 1, material = "default") {
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
  if (vertices.length < 3) throw new Error("a polygon needs at least three vertices");
  const points = vertices.map((vertex) => ({ x: vertex.x, y: vertex.y }));
  let twiceArea = 0;
  let inertiaSum = 0;
  for (let index = 0; index < points.length; index += 1) {
    const start = points[index];
    const end = points[(index + 1) % points.length];
    const cross = start.x * end.y - end.x * start.y;
    twiceArea += cross;
    inertiaSum +=
      cross *
      (start.x * start.x +
        start.y * start.y +
        start.x * end.x +
        start.y * end.y +
        end.x * end.x +
        end.y * end.y);
  }
  const body = {
    id: world.nextId++,
    kind: "polygon",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    vertices: points,
    density,
    material,
    mass: (density * Math.abs(twiceArea)) / 2,
    inertia: (density * Math.abs(inertiaSum)) / 12,
    sleeping: false,
  };
  world.bodies.push(body);
  return body;
}

/**
 * Return a body's collision outline in world space: `{ kind: "circle", center, radius }` for a
 * circle and `{ kind: "polygon", points }` for a polygon rotated by its angle and translated to
 * its position. Throws on a body kind it does not know.
 */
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
        x: vertex.x * cos - vertex.y * sin + body.position.x,
        y: vertex.x * sin + vertex.y * cos + body.position.y,
      })),
    };
  }
  throw new Error(`no outline for body kind ${body.kind}`);
}

/** Wake a body so it integrates again. */
export function wakeBody(body) {
  body.sleeping = false;
}

/**
 * Resolve a body's floor contact at the bottom of the world through its outline. Contact moves the
 * body up so its lowest outline point sits at `world.height`, applies restitution against the
 * downward speed of that point, and applies Coulomb friction bounded by the normal impulse to the
 * horizontal speed of that point. A circle contacts at the bottom of its outline, and a polygon
 * contacts at its lowest outline vertex or at the midpoint of the two vertices tied for lowest.
 */
function resolveFloorContact(world, body) {
  const outline = bodyOutline(body);
  let contactX;
  let contactY;
  if (outline.kind === "circle") {
    contactX = outline.center.x;
    contactY = outline.center.y + outline.radius;
  } else {
    let lowestY = -Infinity;
    for (const point of outline.points) {
      if (point.y > lowestY) lowestY = point.y;
    }
    const tied = [];
    for (const point of outline.points) {
      if (Math.abs(point.y - lowestY) <= 1e-9) tied.push(point);
    }
    if (tied.length === 2) {
      contactX = (tied[0].x + tied[1].x) / 2;
      contactY = (tied[0].y + tied[1].y) / 2;
    } else {
      contactX = tied[0].x;
      contactY = tied[0].y;
    }
  }
  const rx = contactX - body.position.x;
  const ry = contactY - body.position.y;
  if (contactY <= world.height) return;
  body.position.y -= contactY - world.height;
  const contactVelocityY = body.velocity.y + body.angularVelocity * rx;
  if (contactVelocityY <= 0) return;
  const bounce =
    contactVelocityY * FLOOR_RESTITUTION >= REST_SPEED ? FLOOR_RESTITUTION : 0;
  const normalImpulse =
    ((1 + bounce) * contactVelocityY) / (1 / body.mass + (rx * rx) / body.inertia);
  body.velocity.y -= normalImpulse / body.mass;
  body.angularVelocity -= (rx * normalImpulse) / body.inertia;
  // The contact offset from the body center turns linear and angular velocity into the contact point's horizontal speed.
  const contactVelocityX = body.velocity.x - body.angularVelocity * ry;
  const contactMass = 1 / (1 / body.mass + (ry * ry) / body.inertia);
  const frictionImpulse = Math.max(
    -FLOOR_FRICTION * normalImpulse,
    Math.min(FLOOR_FRICTION * normalImpulse, -contactVelocityX * contactMass),
  );
  body.velocity.x += frictionImpulse / body.mass;
  body.angularVelocity -= (ry * frictionImpulse) / body.inertia;
}

/**
 * Advance every body one step under world gravity and damping, updating position and angle,
 * resolve floor contact at friction 0.4 and restitution 0.2, then rebuild `world.contacts` with
 * the SAT contacts of the spatial hash candidate pairs in pair order. `world.contacts` is a fresh
 * array replaced on every call.
 */
export function stepRigidBodies(world, dt) {
  const { gravityY, damping } = world.settings;
  for (const body of world.bodies) {
    body.velocity.y += gravityY * dt;
    body.velocity.x *= damping;
    body.velocity.y *= damping;
    body.angularVelocity *= damping;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
    resolveFloorContact(world, body);
  }
  const pairs = candidatePairs(world.bodies, HASH_CELL_SIZE);
  world.contacts = pairs
    .map((pair) => contactBetween(pair.a, pair.b))
    .filter((contact) => contact !== null);
}
