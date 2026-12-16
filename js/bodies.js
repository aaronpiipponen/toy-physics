// Rigid circle and polygon bodies with a floor contact for the world.
import { add, dot, length, rotate, sub } from "./vec2.js";

/** Material properties by name, with friction, restitution and fill color per material. */
export const MATERIALS = {
  default: { friction: 0.4, restitution: 0.2, color: "#ececf2" },
  rubber: { friction: 0.9, restitution: 0.6, color: "#c96a4a" },
};

const FLOOR_FRICTION = MATERIALS.default.friction;
const FLOOR_RESTITUTION = MATERIALS.default.restitution;
const SLEEP_SPEED = 10;
const SLEEP_ANGULAR_SPEED = 0.1;
const SLEEP_DELAY = 0.5;

/** Append one rigid circle with zero velocity to the world and return it. */
export function makeFallingCircle(world, position, radius, density = 1, material = "default") {
  const id = world.nextId;
  world.nextId += 1;
  const mass = density * Math.PI * radius * radius;
  const inertia = 0.5 * mass * radius * radius;
  const body = {
    kind: "circle",
    id,
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    radius,
    boundingRadius: radius,
    density,
    material,
    sleeping: false,
    sleepTimer: 0,
    mass,
    inertia,
  };
  world.bodies.push(body);
  return body;
}

/** Append one rigid polygon with zero velocity to the world and return it. Vertices are convex, around the centroid, in one consistent winding. */
export function makePolygon(world, position, vertices, density = 1, material = "default") {
  const id = world.nextId;
  world.nextId += 1;
  const copied = vertices.map((vertex) => ({ x: vertex.x, y: vertex.y }));
  let crossSum = 0;
  let inertiaSum = 0;
  let boundingRadius = 0;
  for (let index = 0; index < copied.length; index += 1) {
    const vertex = copied[index];
    const next = copied[(index + 1) % copied.length];
    const cross = vertex.x * next.y - next.x * vertex.y;
    crossSum += cross;
    inertiaSum += cross * (dot(vertex, vertex) + dot(vertex, next) + dot(next, next));
    const vertexRadius = Math.sqrt(dot(vertex, vertex));
    if (vertexRadius > boundingRadius) boundingRadius = vertexRadius;
  }
  const body = {
    kind: "polygon",
    id,
    position: { x: position.x, y: position.y },
    velocity: { x: 0, y: 0 },
    angle: 0,
    angularVelocity: 0,
    vertices: copied,
    density,
    material,
    sleeping: false,
    sleepTimer: 0,
    mass: density * Math.abs(crossSum) * 0.5,
    inertia: density * Math.abs(inertiaSum) / 12,
    boundingRadius,
  };
  world.bodies.push(body);
  return body;
}

/** Return the world space outline vertices of a polygon body, or null for a circle. */
export function bodyOutline(body) {
  if (body.kind === "circle") return null;
  return body.vertices.map((vertex) => add(body.position, rotate(vertex, body.angle)));
}

/** Wake one body and clear its sleep timer. */
export function wakeBody(body) {
  body.sleeping = false;
  body.sleepTimer = 0;
}

/** Integrate rigid bodies for one step and resolve the floor contact. */
export function stepRigidBodies(world, dt) {
  for (const body of world.bodies) {
    if (body.sleeping) {
      if (world.grab?.target === body) wakeBody(body);
      if (body.sleeping) continue;
    }
    body.velocity.y += world.settings.gravityY * dt;
    body.velocity.x *= world.settings.damping;
    body.velocity.y *= world.settings.damping;
    body.angularVelocity *= world.settings.damping;
    body.position.x += body.velocity.x * dt;
    body.position.y += body.velocity.y * dt;
    body.angle += body.angularVelocity * dt;
    if (body.kind === "polygon") {
      const outline = bodyOutline(body);
      let lowestY = outline[0].y;
      for (const point of outline) {
        if (point.y > lowestY) lowestY = point.y;
      }
      if (lowestY > world.height) {
        let contactX = 0;
        let contactY = 0;
        let contactCount = 0;
        for (const point of outline) {
          if (point.y === lowestY) {
            contactX += point.x;
            contactY += point.y;
            contactCount += 1;
          }
        }
        const correction = lowestY - world.height;
        body.position.y -= correction;
        const contactPoint = {
          x: contactX / contactCount,
          y: contactY / contactCount - correction,
        };
        const radius = sub(contactPoint, body.position);
        const pointVelocity = {
          x: body.velocity.x - radius.y * body.angularVelocity,
          y: body.velocity.y + radius.x * body.angularVelocity,
        };
        let normalImpulse = 0;
        if (pointVelocity.y > 0) {
          const crossRN = -radius.x;
          const normalDenominator = 1 / body.mass + (crossRN * crossRN) / body.inertia;
          normalImpulse = ((1 + FLOOR_RESTITUTION) * pointVelocity.y) / normalDenominator;
          body.velocity.y -= normalImpulse / body.mass;
          body.angularVelocity += (-radius.x * normalImpulse) / body.inertia;
        }
        if (Math.abs(body.velocity.y) < 1) body.velocity.y = 0;
        const slipVelocity = body.velocity.x - radius.y * body.angularVelocity;
        const tangentDenominator = 1 / body.mass + (radius.y * radius.y) / body.inertia;
        const desiredImpulse = -slipVelocity / tangentDenominator;
        const frictionLimit = FLOOR_FRICTION * normalImpulse;
        let frictionImpulse = desiredImpulse;
        if (frictionImpulse > frictionLimit) frictionImpulse = frictionLimit;
        if (frictionImpulse < -frictionLimit) frictionImpulse = -frictionLimit;
        body.velocity.x += frictionImpulse / body.mass;
        body.angularVelocity += (-radius.y * frictionImpulse) / body.inertia;
      }
    } else if (body.position.y + body.radius > world.height) {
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
    if (world.grab?.target === body) {
      wakeBody(body);
    } else if (
      length(body.velocity) < SLEEP_SPEED &&
      Math.abs(body.angularVelocity) < SLEEP_ANGULAR_SPEED
    ) {
      body.sleepTimer += dt;
      if (body.sleepTimer >= SLEEP_DELAY) {
        body.sleeping = true;
        body.velocity.x = 0;
        body.velocity.y = 0;
        body.angularVelocity = 0;
      }
    } else {
      body.sleepTimer = 0;
    }
  }
}
