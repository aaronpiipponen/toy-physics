// Rigid circle bodies, their mass and inertia, and their floor contact for the world.

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color. */
export const MATERIALS = { default: { color: "#ececf2" } };

/** Friction coefficient and restitution of a rigid circle's contact with the floor. */
const FLOOR_FRICTION = 0.4;
const FLOOR_RESTITUTION = 0.2;

/** Downward speed below which a floor contact does not bounce. */
const REST_SPEED = 1;

/**
 * Append one rigid circle with zero velocity, zero angle, zero angular velocity, a fresh world id
 * and an awake state to the world and return it. Mass is density times the disc area and inertia is
 * half the mass times the radius squared. Density and material default to 1 and "default"; an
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

/**
 * Resolve a rigid circle's contact with the floor. A circle whose bottom reaches the floor is
 * placed on it. A downward velocity at or above rest speed is reflected with the floor restitution,
 * and a slower one is zeroed. The floor friction reduces the tangential velocity at the contact
 * point up to the Coulomb limit, changing the body's linear and angular velocity together.
 */
function resolveFloorContact(world, body) {
  const floorY = world.height - body.radius;
  if (body.position.y < floorY) return;
  body.position.y = floorY;
  const downward = body.velocity.y;
  if (downward <= 0) return;
  const restitution = downward >= REST_SPEED ? FLOOR_RESTITUTION : 0;
  const normalImpulse = body.mass * (1 + restitution) * downward;
  const contactVelocityX = body.velocity.x - body.angularVelocity * body.radius;
  const maxFriction = FLOOR_FRICTION * normalImpulse;
  const effectiveMass = 1 / (1 / body.mass + (body.radius * body.radius) / body.inertia);
  const friction = Math.max(-maxFriction, Math.min(maxFriction, -effectiveMass * contactVelocityX));
  body.velocity.x += friction / body.mass;
  body.angularVelocity += (-body.radius * friction) / body.inertia;
  body.velocity.y = -restitution * downward;
  if (Math.abs(body.velocity.y) < REST_SPEED) body.velocity.y = 0;
}

/** Integrate every rigid body for one substep under gravity and damping, and resolve its floor contact. */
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
  }
}
