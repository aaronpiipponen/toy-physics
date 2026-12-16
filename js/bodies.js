// Rigid bodies with a floor contact for the world.

/** Friction and restitution values by material name. */
export const MATERIALS = { default: { friction: 0.4, restitution: 0.2, color: "#ececf2" } };

/** Append one rigid circle with zero velocity to the world and return it. */
export function makeFallingCircle(world, position, radius, density = 1, material = "default") {
  if (!Object.hasOwnProperty.call(MATERIALS, material)) {
    throw new Error("unknown material " + material);
  }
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
    sleeping: false,
    restTimer: 0,
    mass,
    inertia,
  };
  world.nextId += 1;
  world.bodies.push(body);
  return body;
}

/** Append one rigid polygon with zero velocity to the world and return it. */
export function makePolygon(world, position, points, density = 1, material = "default") {
  if (!Object.hasOwnProperty.call(MATERIALS, material)) {
    throw new Error("unknown material " + material);
  }
  if (points.length < 3) {
    throw new Error("polygon needs at least three points");
  }
  let areaSum = 0;
  let inertiaSum = 0;
  for (let index = 0; index < points.length; index += 1) {
    const a = points[index];
    const b = points[(index + 1) % points.length];
    const cross = a.x * b.y - a.y * b.x;
    areaSum += cross;
    inertiaSum += cross * (a.x * a.x + a.y * a.y + a.x * b.x + a.y * b.y + b.x * b.x + b.y * b.y);
  }
  const signedArea = areaSum / 2;
  if (signedArea === 0) {
    throw new Error("polygon area is zero");
  }
  const mass = density * Math.abs(signedArea);
  const inertia = density * Math.abs(inertiaSum) / 12;
  const body = {
    id: world.nextId,
    kind: "polygon",
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    points: points.map((point) => ({ x: point.x, y: point.y })),
    density,
    material,
    sleeping: false,
    restTimer: 0,
    mass,
    inertia,
  };
  world.nextId += 1;
  world.bodies.push(body);
  return body;
}

/** Return the world space outline of a body. */
export function bodyOutline(body) {
  if (body.kind === "circle") {
    return { kind: "circle", center: { x: body.position.x, y: body.position.y }, radius: body.radius };
  }
  if (body.kind === "polygon") {
    const cos = Math.cos(body.angle);
    const sin = Math.sin(body.angle);
    return {
      kind: "polygon",
      points: body.points.map((point) => ({
        x: cos * point.x - sin * point.y + body.position.x,
        y: sin * point.x + cos * point.y + body.position.y,
      })),
    };
  }
  throw new Error("unknown body kind " + body.kind);
}

/** Wake a body and clear its rest timer. */
export function wakeBody(body) {
  body.sleeping = false;
  body.restTimer = 0;
}

/** Apply gravity and damping to rigid bodies for one step and resolve the floor contact. */
export function stepRigidBodies(world, dt) {
  for (const body of world.bodies) {
    if (world.grab && world.grab.target === body) {
      wakeBody(body);
    }
    if (body.sleeping) continue;
    body.velocity.y += world.settings.gravityY * dt;
    body.velocity.x *= world.settings.damping;
    body.velocity.y *= world.settings.damping;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
    const lowest = body.kind === "circle" ? body.position.y + body.radius : Math.max(...bodyOutline(body).points.map((point) => point.y));
    if (lowest > world.height) {
      body.position.y -= lowest - world.height;
      if (body.velocity.y > 0) body.velocity.y = -body.velocity.y * 0.2;
      body.velocity.x *= 0.6;
      if (Math.abs(body.velocity.y) < 1) body.velocity.y = 0;
    }
  }
}
