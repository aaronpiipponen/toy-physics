// Rigid circle bodies with a floor contact for the world.

const FLOOR_FRICTION = 0.4;
const FLOOR_RESTITUTION = 0.2;

/** Append one rigid circle with zero velocity to the world and return it. */
export function makeFallingCircle(world, position, radius, density = 1) {
  const mass = density * Math.PI * radius * radius;
  const inertia = 0.5 * mass * radius * radius;
  const body = {
    kind: "circle",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    radius,
    density,
    mass,
    inertia,
  };
  world.bodies.push(body);
  return body;
}

/** Integrate rigid circles for one step and resolve the floor contact. */
export function stepRigidBodies(world, dt) {
  for (const body of world.bodies) {
    body.velocity.y += world.settings.gravityY * dt;
    body.velocity.x *= world.settings.damping;
    body.velocity.y *= world.settings.damping;
    body.angularVelocity *= world.settings.damping;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
    if (body.position.y + body.radius > world.height) {
      body.position.y = world.height - body.radius;
      const normalVelocity = body.velocity.y;
      let normalImpulse = 0;
      if (normalVelocity > 0) {
        body.velocity.y = -FLOOR_RESTITUTION * normalVelocity;
        normalImpulse = (1 + FLOOR_RESTITUTION) * normalVelocity * body.mass;
      }
      if (Math.abs(body.velocity.y) < 1) body.velocity.y = 0;
      const slipVelocity = body.velocity.x - body.angularVelocity * body.radius;
      const desiredImpulse =
        -slipVelocity / (1 / body.mass + (body.radius * body.radius) / body.inertia);
      const frictionLimit = FLOOR_FRICTION * normalImpulse;
      let frictionImpulse = desiredImpulse;
      if (frictionImpulse > frictionLimit) frictionImpulse = frictionLimit;
      if (frictionImpulse < -frictionLimit) frictionImpulse = -frictionLimit;
      body.velocity.x += frictionImpulse / body.mass;
      body.angularVelocity += (-body.radius * frictionImpulse) / body.inertia;
    }
  }
}
