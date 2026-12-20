// Rigid circle bodies and their step with floor contact for the world.

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color. */
export const MATERIALS = { default: { color: "#ececf2" } };

const FLOOR_FRICTION = 0.4;
const FLOOR_RESTITUTION = 0.2;
// Outgoing floor speeds below this stop instead of bouncing.
const REST_SPEED = 1;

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
 * Resolve a body's floor contact at the bottom of the world. Contact clamps the center one radius
 * above `world.height`, applies restitution against the downward speed, and applies Coulomb
 * friction bounded by the normal impulse to the horizontal speed at the contact point.
 */
function resolveFloorContact(world, body) {
  if (body.position.y + body.radius <= world.height) return;
  body.position.y = world.height - body.radius;
  if (body.velocity.y <= 0) return;
  const normalVelocity = body.velocity.y;
  const bounce = normalVelocity * FLOOR_RESTITUTION >= REST_SPEED ? FLOOR_RESTITUTION : 0;
  body.velocity.y = -normalVelocity * bounce;
  const normalImpulse = body.mass * normalVelocity * (1 + bounce);
  // The contact point sits one radius below the center, so its horizontal speed subtracts the spin contribution.
  const contactVelocityX = body.velocity.x - body.angularVelocity * body.radius;
  const contactMass = 1 / (1 / body.mass + (body.radius * body.radius) / body.inertia);
  const frictionImpulse = Math.max(
    -FLOOR_FRICTION * normalImpulse,
    Math.min(FLOOR_FRICTION * normalImpulse, -contactVelocityX * contactMass),
  );
  body.velocity.x += frictionImpulse / body.mass;
  body.angularVelocity -= (body.radius * frictionImpulse) / body.inertia;
}

/**
 * Advance every body one step under world gravity and damping, updating position and angle, then
 * resolve floor contact at friction 0.4 and restitution 0.2.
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
}
