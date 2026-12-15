// Falling circle bodies with a floor bounce for the world.

/** Append one falling circle with zero velocity to the world and return it. */
export function makeFallingCircle(world, position, radius) {
  const body = { id: world.nextId, kind: "circle", position: { x: position.x, y: position.y }, velocity: { x: 0, y: 0 }, radius };
  world.nextId += 1;
  world.bodies.push(body);
  return body;
}

/** Return the circle outline of a falling circle body. */
export function bodyOutline(body) {
  return { kind: "circle", center: { x: body.position.x, y: body.position.y }, radius: body.radius };
}

/** Apply gravity to falling circles for one step and bounce them on the floor. */
export function stepFallingBodies(world, dt) {
  for (const body of world.bodies) {
    body.velocity.y += world.settings.gravityY * dt;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    if (body.position.y + body.radius > world.height) {
      body.position.y = world.height - body.radius;
      body.velocity.y = -body.velocity.y * 0.5;
      if (Math.abs(body.velocity.y) < 1) body.velocity.y = 0;
    }
  }
}
