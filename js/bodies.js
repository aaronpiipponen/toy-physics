// Rigid circle bodies, their materials and the floor contact for the world.

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color. */
export const MATERIALS = { default: { color: "#ececf2" } };

/** Coefficient of friction between a body and the floor. */
const FLOOR_FRICTION = 0.4;

/** Fraction of the normal speed a body keeps when it hits the floor. */
const FLOOR_RESTITUTION = 0.2;

/**
 * Append one rigid circle with zero velocity, zero angle and a fresh world id to the world and
 * return it. Mass is the density times the disc area and inertia is one half of mass times radius
 * squared. Density and material default to 1 and "default"; an unknown material throws.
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
 * Apply gravity and damping to rigid bodies for one substep, advance each position and angle, and
 * resolve the floor contact of each circle with friction and restitution.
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
    if (body.position.y + body.radius > world.height) {
      body.position.y = world.height - body.radius;
      if (body.velocity.y > 0) {
        body.velocity.y = -body.velocity.y * FLOOR_RESTITUTION;
        if (Math.abs(body.velocity.y) < 1) body.velocity.y = 0;
      }
      body.velocity.x *= 1 - FLOOR_FRICTION;
      body.angularVelocity *= 1 - FLOOR_FRICTION;
    }
  }
}
