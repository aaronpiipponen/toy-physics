// Impulse contact solver resolving rigid body contacts with normal impulses, friction and positional correction.
import {
  materialPair,
  SLEEP_ANGULAR_SPEED,
  SLEEP_LINEAR_SPEED,
  wakeBody,
} from "./bodies.js";
import { dot, length, scale, sub } from "./vec2.js";

/** Overlap in world units left uncorrected by positional correction. */
export const CONTACT_SLOP = 0.05;

/** Contact closing speed in world units per second below which restitution is zero. */
const RESTITUTION_SPEED_THRESHOLD = 1;

/** Fraction of the excess contact penetration removed by positional correction in one substep. */
const POSITION_CORRECTION = 0.8;

/** Number of impulse passes over the sorted contacts in one substep. */
const IMPULSE_PASSES = 2;

function cross(vectorA, vectorB) {
  return vectorA.x * vectorB.y - vectorA.y * vectorB.x;
}

function pointVelocity(body, offset) {
  return {
    x: body.velocity.x - body.angularVelocity * offset.y,
    y: body.velocity.y + body.angularVelocity * offset.x,
  };
}

function wakeContactBodies(a, b) {
  if (a.sleeping && b.sleeping) return;
  if (a.sleeping !== b.sleeping) {
    const sleeping = a.sleeping ? a : b;
    const awake = a.sleeping ? b : a;
    if (
      length(awake.velocity) > SLEEP_LINEAR_SPEED ||
      Math.abs(awake.angularVelocity) > SLEEP_ANGULAR_SPEED
    ) {
      wakeBody(sleeping);
    }
  }
}

function applyPointImpulses(
  a,
  b,
  normal,
  points,
  material,
  invMassA,
  invMassB,
  invInertiaA,
  invInertiaB,
) {
  for (const point of points) {
    const rA = sub(point, a.position);
    const rB = sub(point, b.position);
    let vRel = sub(pointVelocity(b, rB), pointVelocity(a, rA));
    const vn = dot(vRel, normal);
    if (vn >= 0) continue;
    const restitution = vn > -RESTITUTION_SPEED_THRESHOLD ? 0 : material.restitution;
    const normalCrossA = cross(rA, normal);
    const normalCrossB = cross(rB, normal);
    const denom =
      invMassA +
      invMassB +
      invInertiaA * normalCrossA * normalCrossA +
      invInertiaB * normalCrossB * normalCrossB;
    const j = (-(1 + restitution) * vn) / denom;
    const normalImpulse = scale(normal, j);
    a.velocity.x -= normalImpulse.x * invMassA;
    a.velocity.y -= normalImpulse.y * invMassA;
    a.angularVelocity -= cross(rA, normalImpulse) * invInertiaA;
    b.velocity.x += normalImpulse.x * invMassB;
    b.velocity.y += normalImpulse.y * invMassB;
    b.angularVelocity += cross(rB, normalImpulse) * invInertiaB;

    vRel = sub(pointVelocity(b, rB), pointVelocity(a, rA));
    const tangent = { x: -normal.y, y: normal.x };
    const vt = dot(vRel, tangent);
    const tangentCrossA = cross(rA, tangent);
    const tangentCrossB = cross(rB, tangent);
    const tangentDenom =
      invMassA +
      invMassB +
      invInertiaA * tangentCrossA * tangentCrossA +
      invInertiaB * tangentCrossB * tangentCrossB;
    const maxFriction = material.friction * j;
    let jt = -vt / tangentDenom;
    if (jt > maxFriction) jt = maxFriction;
    else if (jt < -maxFriction) jt = -maxFriction;
    const frictionImpulse = scale(tangent, jt);
    a.velocity.x -= frictionImpulse.x * invMassA;
    a.velocity.y -= frictionImpulse.y * invMassA;
    a.angularVelocity -= cross(rA, frictionImpulse) * invInertiaA;
    b.velocity.x += frictionImpulse.x * invMassB;
    b.velocity.y += frictionImpulse.y * invMassB;
    b.angularVelocity += cross(rB, frictionImpulse) * invInertiaB;
  }
}

/**
 * Resolve the world's contacts by impulse for one substep. Contacts are sorted in place by `a.id`
 * then `b.id`, and contact points keep their order. A contact of two sleeping bodies is skipped. A
 * sleeping body woken by an awake body moving above the sleep speed thresholds joins the solve.
 * Sleeping bodies act as infinite mass. Each approaching contact point receives a normal impulse
 * with restitution from the material pair and a friction impulse clamped by the pair friction,
 * both with angular terms from the contact offset, in two impulse passes over the contacts. Each
 * contact the solve does not skip as both sleeping then receives one positional correction that
 * changes positions and no velocities.
 */
export function solveContacts(world) {
  world.contacts.sort((left, right) => {
    if (left.a.id !== right.a.id) return left.a.id - right.a.id;
    return left.b.id - right.b.id;
  });
  for (let pass = 0; pass < IMPULSE_PASSES; pass += 1) {
    for (const contact of world.contacts) {
      const { a, b, normal, points } = contact;
      wakeContactBodies(a, b);
      if (a.sleeping && b.sleeping) continue;
      const invMassA = a.sleeping ? 0 : 1 / a.mass;
      const invMassB = b.sleeping ? 0 : 1 / b.mass;
      const invInertiaA = a.sleeping ? 0 : 1 / a.inertia;
      const invInertiaB = b.sleeping ? 0 : 1 / b.inertia;
      const material = materialPair(a.material, b.material);
      applyPointImpulses(
        a,
        b,
        normal,
        points,
        material,
        invMassA,
        invMassB,
        invInertiaA,
        invInertiaB,
      );
    }
  }
  for (const contact of world.contacts) {
    const { a, b, normal, penetration } = contact;
    if (a.sleeping && b.sleeping) continue;
    const invMassA = a.sleeping ? 0 : 1 / a.mass;
    const invMassB = b.sleeping ? 0 : 1 / b.mass;
    const correction = Math.max(penetration - CONTACT_SLOP, 0) * POSITION_CORRECTION;
    const totalInvMass = invMassA + invMassB;
    const shareA = invMassA / totalInvMass;
    const shareB = invMassB / totalInvMass;
    a.position.x -= normal.x * correction * shareA;
    a.position.y -= normal.y * correction * shareA;
    b.position.x += normal.x * correction * shareB;
    b.position.y += normal.y * correction * shareB;
  }
}
