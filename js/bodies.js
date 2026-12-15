// Rigid circle bodies with a floor contact for the world.

/** Append one rigid circle with zero velocity to the world and return it. */
export function makeFallingCircle(world, position, radius, density = 1, material = "default") {
  const mass = density * Math.PI * radius * radius;
  const inertia = 0.5 * mass * radius * radius;
  const body = {
    id: world.nextId,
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
  };
  world.nextId += 1;
  world.bodies.push(body);
  return body;
}

/** Apply gravity and damping to rigid circles for one step and resolve the floor contact. */
export function stepRigidBodies(world, dt) {
  for (const body of world.bodies) {
    body.velocity.y += world.settings.gravityY * dt;
    body.velocity.x *= world.settings.damping;
    body.velocity.y *= world.settings.damping;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
    if (body.position.y + body.radius > world.height) {
      body.position.y = world.height - body.radius;
      if (body.velocity.y > 0) body.velocity.y = -body.velocity.y * 0.2;
      body.velocity.x *= 0.6;
      if (Math.abs(body.velocity.y) < 1) body.velocity.y = 0;
    }
  }
}
