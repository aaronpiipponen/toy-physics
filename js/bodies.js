// Rigid bodies, their outlines, floor contact and the one body step.

/** Return the materials a body may name, keyed by name. Each entry carries the material's display color. */
export const MATERIALS = { default: { color: "#ececf2" } };

/** Return the friction coefficient of a rigid body's contact with the floor. */
export const FLOOR_FRICTION = 0.4;

/** Return the restitution of a rigid body's contact with the floor. */
export const FLOOR_RESTITUTION = 0.2;

// Vertical speeds under this threshold stop bouncing so a floor contact comes to rest.
const REST_SPEED = 1;

/**
 * Append one rigid circle to the world and return it. The circle has zero velocity and angular
 * velocity, a fresh world id, mass from its area and density, disc inertia and an awake state.
 * Density and material default to 1 and "default"; an unknown material throws.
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
 * Advance every rigid body for one substep: apply the world's gravity and damping, integrate
 * position and angle, and resolve contact with the floor at FLOOR_FRICTION and FLOOR_RESTITUTION.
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
    const floorY = world.height - body.radius;
    if (body.position.y > floorY) {
      body.position.y = floorY;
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
