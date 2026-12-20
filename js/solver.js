// Impulse solver for rigid body contacts with per-material friction and restitution.
import { dot, scale, sub } from "./vec2.js";

/** Number of sequential impulse iterations per contact solve. */
const SOLVER_ITERATIONS = 10;

/** Penetration depth in world units left uncorrected by the position pass. */
const PENETRATION_SLOP = 0.05;

/** Minimum closing speed in world units per second that a contact restitutes. */
const RESTITUTION_SPEED = 1;

/** Return a body's inverse mass, or zero while it sleeps. */
function inverseMass(body) {
  return body.sleeping ? 0 : 1 / body.mass;
}

/** Return a body's inverse inertia, or zero while it sleeps. */
function inverseInertia(body) {
  return body.sleeping ? 0 : 1 / body.inertia;
}

/** Return the velocity of a point at offset from a body's center. */
function velocityAt(body, offset) {
  return {
    x: body.velocity.x - body.angularVelocity * offset.y,
    y: body.velocity.y + body.angularVelocity * offset.x,
  };
}

/** Apply an impulse at offset from a body's center with the supplied inverse mass and inertia. */
function applyImpulse(body, offset, impulseX, impulseY, invMass, invInertia) {
  body.velocity.x += impulseX * invMass;
  body.velocity.y += impulseY * invMass;
  body.angularVelocity += (offset.x * impulseY - offset.y * impulseX) * invInertia;
}

/**
 * Solve the contacts in `world.contacts` in array order with sequential normal and friction
 * impulses, then correct penetration beyond the slop by position. Accumulated impulses and bounce
 * targets reset for each call. A contact sleeps only while both of its bodies sleep, and a
 * sleeping body has zero inverse mass and inertia. Contacts and their points are read in order and
 * are not modified.
 */
export function solveContacts(world) {
  const contacts = world.contacts;
  const accumulatedNormal = contacts.map((contact) => contact.points.map(() => 0));
  const accumulatedTangent = contacts.map((contact) => contact.points.map(() => 0));
  const bounceTargets = contacts.map((contact) =>
    contact.points.map((point) => {
      const rA = sub(point, contact.a.position);
      const rB = sub(point, contact.b.position);
      const vRel = sub(velocityAt(contact.b, rB), velocityAt(contact.a, rA));
      const vn = dot(vRel, contact.normal);
      return vn < -RESTITUTION_SPEED ? -contact.restitution * vn : 0;
    }),
  );
  for (let iteration = 0; iteration < SOLVER_ITERATIONS; iteration += 1) {
    for (let contactIndex = 0; contactIndex < contacts.length; contactIndex += 1) {
      const contact = contacts[contactIndex];
      const a = contact.a;
      const b = contact.b;
      if (a.sleeping && b.sleeping) continue;
      const invMassA = inverseMass(a);
      const invMassB = inverseMass(b);
      const invInertiaA = inverseInertia(a);
      const invInertiaB = inverseInertia(b);
      const n = contact.normal;
      const t = { x: -n.y, y: n.x };
      for (let pointIndex = 0; pointIndex < contact.points.length; pointIndex += 1) {
        const point = contact.points[pointIndex];
        const rA = sub(point, a.position);
        const rB = sub(point, b.position);
        const vRel = sub(velocityAt(b, rB), velocityAt(a, rA));
        const vn = dot(vRel, n);
        const rnA = rA.x * n.y - rA.y * n.x;
        const rnB = rB.x * n.y - rB.y * n.x;
        const denom = invMassA + invMassB + rnA * rnA * invInertiaA + rnB * rnB * invInertiaB;
        const jn = (bounceTargets[contactIndex][pointIndex] - vn) / denom;
        const nextNormal = Math.max(0, accumulatedNormal[contactIndex][pointIndex] + jn);
        const appliedNormal = nextNormal - accumulatedNormal[contactIndex][pointIndex];
        accumulatedNormal[contactIndex][pointIndex] = nextNormal;
        const normalImpulse = scale(n, appliedNormal);
        applyImpulse(b, rB, normalImpulse.x, normalImpulse.y, invMassB, invInertiaB);
        applyImpulse(a, rA, -normalImpulse.x, -normalImpulse.y, invMassA, invInertiaA);
        const vRelAfter = sub(velocityAt(b, rB), velocityAt(a, rA));
        const vt = dot(vRelAfter, t);
        const rtA = rA.x * t.y - rA.y * t.x;
        const rtB = rB.x * t.y - rB.y * t.x;
        const denomT = invMassA + invMassB + rtA * rtA * invInertiaA + rtB * rtB * invInertiaB;
        const jt = -vt / denomT;
        const limit = contact.friction * nextNormal;
        const nextTangent = Math.max(
          -limit,
          Math.min(limit, accumulatedTangent[contactIndex][pointIndex] + jt),
        );
        const appliedTangent = nextTangent - accumulatedTangent[contactIndex][pointIndex];
        accumulatedTangent[contactIndex][pointIndex] = nextTangent;
        const tangentImpulse = scale(t, appliedTangent);
        applyImpulse(b, rB, tangentImpulse.x, tangentImpulse.y, invMassB, invInertiaB);
        applyImpulse(a, rA, -tangentImpulse.x, -tangentImpulse.y, invMassA, invInertiaA);
      }
    }
  }
  for (const contact of contacts) {
    const invMassA = inverseMass(contact.a);
    const invMassB = inverseMass(contact.b);
    const correction = Math.max(0, contact.penetration - PENETRATION_SLOP);
    const totalInverseMass = invMassA + invMassB;
    if (correction > 0 && totalInverseMass > 0) {
      const moveA = scale(contact.normal, (-correction * invMassA) / totalInverseMass);
      const moveB = scale(contact.normal, (correction * invMassB) / totalInverseMass);
      contact.a.position.x += moveA.x;
      contact.a.position.y += moveA.y;
      contact.b.position.x += moveB.x;
      contact.b.position.y += moveB.y;
    }
  }
}
