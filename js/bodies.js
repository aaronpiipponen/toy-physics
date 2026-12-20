// Rigid circle bodies with their rigid-body step and floor contact for the world.

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color. */
export const MATERIALS = { default: { color: "#ececf2" } };

/** Normal rebound speed in units per second below which a floor contact comes to rest instead of bouncing. */
const FLOOR_REST_SPEED = 1;

/** Coefficient of friction between a rigid body and the floor. */
const FLOOR_FRICTION = 0.4;

/** Coefficient of restitution between a rigid body and the floor. */
const FLOOR_RESTITUTION = 0.2;

/**
 * Append one rigid circle with zero velocity and angular velocity, a fresh world id and an awake
 * state to the world and return it. Mass is density times the disc area and inertia is one half
 * times mass times radius squared. Density and material default to 1 and "default". An unknown
 * material throws.
 */
export function makeFallingCircle(world, position, radius, density = 1, material = "default") {
  if (!(material in MATERIALS)) throw new Error(`unknown material: ${material}`);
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

/** Resolve a floor contact for a rigid circle that reaches below the world floor. */
function resolveFloorContact(world, body) {
  if (body.position.y + body.radius <= world.height) return;
  body.position.y = world.height - body.radius;
  const incomingSpeed = body.velocity.y;
  if (incomingSpeed <= 0) return;
  const bounceSpeed = incomingSpeed * FLOOR_RESTITUTION;
  body.velocity.y = bounceSpeed < FLOOR_REST_SPEED ? 0 : -bounceSpeed;
  const normalImpulse = body.mass * (incomingSpeed - body.velocity.y);
  // The contact point sits below the center, so its tangential speed combines linear and angular motion.
  const contactSpeed = body.velocity.x - body.angularVelocity * body.radius;
  if (contactSpeed === 0) return;
  const effectiveMass = 1 / (1 / body.mass + (body.radius * body.radius) / body.inertia);
  const frictionImpulse = Math.max(
    -FLOOR_FRICTION * normalImpulse,
    Math.min(FLOOR_FRICTION * normalImpulse, -contactSpeed * effectiveMass),
  );
  body.velocity.x += frictionImpulse / body.mass;
  body.angularVelocity -= (body.radius * frictionImpulse) / body.inertia;
}

/** Integrate every rigid body for one substep under world gravity and damping, then resolve floor contacts. */
export function stepRigidBodies(world, dt) {
  for (const body of world.bodies) {
    body.velocity.x *= world.settings.damping;
    body.velocity.y = body.velocity.y * world.settings.damping + world.settings.gravityY * dt;
    body.angularVelocity *= world.settings.damping;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
    resolveFloorContact(world, body);
  }
}
