// Sequential impulse resolution for rigid body contacts in id order.
import { MATERIALS, wakeBody } from "./bodies.js";
import { add, dot, length, scale, sub } from "./vec2.js";

const SLOP = 0.01;
const CORRECTION = 0.8;
const REST_SPEED = 20;
const WAKE_SPEED = 20;

/** Return the two dimensional cross product of two vectors. */
function cross(a, b) {
  return a.x * b.y - a.y * b.x;
}

/** Return the velocity of a contact point on a rigid body. */
function pointVelocity(body, radius) {
  return {
    x: body.velocity.x - radius.y * body.angularVelocity,
    y: body.velocity.y + radius.x * body.angularVelocity,
  };
}

/** Return the inverse mass of a body, with zero for a sleeping body. */
function inverseMass(body) {
  return body.sleeping ? 0 : 1 / body.mass;
}

/** Return the inverse inertia of a body, with zero for a sleeping body. */
function inverseInertia(body) {
  return body.sleeping ? 0 : 1 / body.inertia;
}

/** Apply an impulse at a radius from the body center. */
function applyImpulse(body, impulse, radius) {
  if (body.sleeping) return;
  body.velocity = add(body.velocity, scale(impulse, inverseMass(body)));
  body.angularVelocity += inverseInertia(body) * cross(radius, impulse);
}

/** Resolve world contacts with sequential impulses in body id order. */
export function resolveContacts(world) {
  world.contacts.sort((left, right) => left.a.id - right.a.id || left.b.id - right.b.id);
  for (const contact of world.contacts) {
    const a = contact.a;
    const b = contact.b;
    if (world.grab?.target === a) wakeBody(a);
    if (world.grab?.target === b) wakeBody(b);
    if (a.sleeping && !b.sleeping && length(b.velocity) > WAKE_SPEED) wakeBody(a);
    if (b.sleeping && !a.sleeping && length(a.velocity) > WAKE_SPEED) wakeBody(b);
    if (a.sleeping && b.sleeping) continue;
    const radiusA = sub(contact.point, a.position);
    const radiusB = sub(contact.point, b.position);
    const n = contact.normal;
    const t = { x: -n.y, y: n.x };
    let relative = sub(pointVelocity(b, radiusB), pointVelocity(a, radiusA));
    const velocityAlongNormal = dot(relative, n);
    const friction = Math.sqrt(
      MATERIALS[a.material].friction * MATERIALS[b.material].friction,
    );
    let restitution = Math.max(
      MATERIALS[a.material].restitution,
      MATERIALS[b.material].restitution,
    );
    if (Math.abs(velocityAlongNormal) <= REST_SPEED) restitution = 0;
    const effectiveMass =
      inverseMass(a) +
      inverseMass(b) +
      inverseInertia(a) * cross(radiusA, n) ** 2 +
      inverseInertia(b) * cross(radiusB, n) ** 2;
    if (velocityAlongNormal < 0 && effectiveMass > 0) {
      const normalImpulse = (-(1 + restitution) * velocityAlongNormal) / effectiveMass;
      applyImpulse(a, scale(n, -normalImpulse), radiusA);
      applyImpulse(b, scale(n, normalImpulse), radiusB);
      relative = sub(pointVelocity(b, radiusB), pointVelocity(a, radiusA));
      const velocityAlongTangent = dot(relative, t);
      const tangentEffectiveMass =
        inverseMass(a) +
        inverseMass(b) +
        inverseInertia(a) * cross(radiusA, t) ** 2 +
        inverseInertia(b) * cross(radiusB, t) ** 2;
      if (tangentEffectiveMass > 0) {
        let tangentImpulse = -velocityAlongTangent / tangentEffectiveMass;
        const frictionLimit = friction * normalImpulse;
        if (tangentImpulse > frictionLimit) tangentImpulse = frictionLimit;
        if (tangentImpulse < -frictionLimit) tangentImpulse = -frictionLimit;
        applyImpulse(a, scale(t, -tangentImpulse), radiusA);
        applyImpulse(b, scale(t, tangentImpulse), radiusB);
      }
    }
    const totalInverseMass = inverseMass(a) + inverseMass(b);
    if (totalInverseMass > 0 && contact.depth > SLOP) {
      const correction = scale(n, ((contact.depth - SLOP) * CORRECTION) / totalInverseMass);
      a.position = sub(a.position, scale(correction, inverseMass(a)));
      b.position = add(b.position, scale(correction, inverseMass(b)));
    }
  }
}
