// Impulse solver for rigid body contacts with per-material friction and restitution.
import { dot, scale, sub } from "./vec2.js";

/** Number of sequential impulse iterations per contact solve. */
const SOLVER_ITERATIONS = 10;

/** Penetration depth in world units left uncorrected by the position pass. */
const PENETRATION_SLOP = 0.05;

/** Minimum closing speed in world units per second that a body contact restitutes. */
const RESTITUTION_SPEED = 1;

/** Return a body's inverse mass, or zero for the static floor and while the body sleeps. */
function inverseMass(body) {
  return body === null || body.sleeping ? 0 : 1 / body.mass;
}

/** Return a body's inverse inertia, or zero for the static floor and while the body sleeps. */
function inverseInertia(body) {
  return body === null || body.sleeping ? 0 : 1 / body.inertia;
}

/** Return the velocity of a point at offset from a body's center, or zero for the static floor. */
function velocityAt(body, offset) {
  if (body === null) return { x: 0, y: 0 };
  return {
    x: body.velocity.x - body.angularVelocity * offset.y,
    y: body.velocity.y + body.angularVelocity * offset.x,
  };
}

/** Apply an impulse at offset from a body's center with the supplied inverse mass and inertia. */
function applyImpulse(body, offset, impulseX, impulseY, invMass, invInertia) {
  if (body === null) return;
  body.velocity.x += impulseX * invMass;
  body.velocity.y += impulseY * invMass;
  body.angularVelocity += (offset.x * impulseY - offset.y * impulseX) * invInertia;
}

/**
 * Solve the floor contacts followed by the contacts in `world.contacts`, reading each contact's
 * points in array order. Each contact's normal impulses are computed together from one velocity
 * snapshot and then applied, and its tangent impulses are computed together and then applied, with
 * accumulated impulses and bounce targets reset for each call. Body contacts restitute above the
 * restitution speed and floor contacts use their rest speed. Penetration beyond the slop is
 * corrected for body contacts, and floor penetration is corrected in full, split by inverse mass.
 * A contact sleeps only while both partners sleep or are static. The solver mutates body velocities,
 * angular velocities and positions, leaves `world.contacts` entries untouched and stores no state.
 */
export function solveContacts(world, floorContacts) {
  const bodyContacts = world.contacts;
  const contacts = [...floorContacts, ...bodyContacts];
  const accumulatedNormal = contacts.map((contact) => contact.points.map(() => 0));
  const accumulatedTangent = contacts.map((contact) => contact.points.map(() => 0));
  const bounceTargets = contacts.map((contact) =>
    contact.points.map((point) => {
      const rA = sub(point, contact.a.position);
      const rB = contact.b === null ? { x: 0, y: 0 } : sub(point, contact.b.position);
      const vRel = sub(velocityAt(contact.b, rB), velocityAt(contact.a, rA));
      const vn = dot(vRel, contact.normal);
      if (contact.b === null) {
        const closing = -vn;
        if (closing <= 0) return 0;
        const reflected = contact.restitution * closing;
        return reflected >= contact.restSpeed ? reflected : 0;
      }
      return vn < -RESTITUTION_SPEED ? -contact.restitution * vn : 0;
    }),
  );
  for (let iteration = 0; iteration < SOLVER_ITERATIONS; iteration += 1) {
    for (let contactIndex = 0; contactIndex < contacts.length; contactIndex += 1) {
      const contact = contacts[contactIndex];
      const a = contact.a;
      const b = contact.b;
      if ((a === null || a.sleeping) && (b === null || b.sleeping)) continue;
      const invMassA = inverseMass(a);
      const invMassB = inverseMass(b);
      const invInertiaA = inverseInertia(a);
      const invInertiaB = inverseInertia(b);
      const n = contact.normal;
      const t = { x: -n.y, y: n.x };
      const normalDeltas = [];
      for (let pointIndex = 0; pointIndex < contact.points.length; pointIndex += 1) {
        const point = contact.points[pointIndex];
        const rA = sub(point, a.position);
        const rB = b === null ? { x: 0, y: 0 } : sub(point, b.position);
        const vRel = sub(velocityAt(b, rB), velocityAt(a, rA));
        const vn = dot(vRel, n);
        const rnA = rA.x * n.y - rA.y * n.x;
        const rnB = b === null ? 0 : rB.x * n.y - rB.y * n.x;
        const denom = invMassA + invMassB + rnA * rnA * invInertiaA + rnB * rnB * invInertiaB;
        const jn = (bounceTargets[contactIndex][pointIndex] - vn) / denom;
        const nextNormal = Math.max(0, accumulatedNormal[contactIndex][pointIndex] + jn);
        const appliedNormal = nextNormal - accumulatedNormal[contactIndex][pointIndex];
        accumulatedNormal[contactIndex][pointIndex] = nextNormal;
        normalDeltas.push({ rA, rB, appliedNormal });
      }
      for (const pointDelta of normalDeltas) {
        const normalImpulse = scale(n, pointDelta.appliedNormal);
        applyImpulse(b, pointDelta.rB, normalImpulse.x, normalImpulse.y, invMassB, invInertiaB);
        applyImpulse(a, pointDelta.rA, -normalImpulse.x, -normalImpulse.y, invMassA, invInertiaA);
      }
      const tangentDeltas = [];
      for (let pointIndex = 0; pointIndex < contact.points.length; pointIndex += 1) {
        const point = contact.points[pointIndex];
        const rA = sub(point, a.position);
        const rB = b === null ? { x: 0, y: 0 } : sub(point, b.position);
        const vRel = sub(velocityAt(b, rB), velocityAt(a, rA));
        const vt = dot(vRel, t);
        const rtA = rA.x * t.y - rA.y * t.x;
        const rtB = b === null ? 0 : rB.x * t.y - rB.y * t.x;
        const denomT = invMassA + invMassB + rtA * rtA * invInertiaA + rtB * rtB * invInertiaB;
        const jt = -vt / denomT;
        const limit = contact.friction * accumulatedNormal[contactIndex][pointIndex];
        const nextTangent = Math.max(
          -limit,
          Math.min(limit, accumulatedTangent[contactIndex][pointIndex] + jt),
        );
        const appliedTangent = nextTangent - accumulatedTangent[contactIndex][pointIndex];
        accumulatedTangent[contactIndex][pointIndex] = nextTangent;
        tangentDeltas.push({ rA, rB, appliedTangent });
      }
      for (const pointDelta of tangentDeltas) {
        const tangentImpulse = scale(t, pointDelta.appliedTangent);
        applyImpulse(b, pointDelta.rB, tangentImpulse.x, tangentImpulse.y, invMassB, invInertiaB);
        applyImpulse(a, pointDelta.rA, -tangentImpulse.x, -tangentImpulse.y, invMassA, invInertiaA);
      }
    }
  }
  for (const contact of contacts) {
    const invMassA = inverseMass(contact.a);
    const invMassB = inverseMass(contact.b);
    const correction =
      contact.b === null ? contact.penetration : Math.max(0, contact.penetration - PENETRATION_SLOP);
    const totalInverseMass = invMassA + invMassB;
    if (correction > 0 && totalInverseMass > 0) {
      const moveA = scale(contact.normal, (-correction * invMassA) / totalInverseMass);
      contact.a.position.x += moveA.x;
      contact.a.position.y += moveA.y;
      if (contact.b !== null) {
        const moveB = scale(contact.normal, (correction * invMassB) / totalInverseMass);
        contact.b.position.x += moveB.x;
        contact.b.position.y += moveB.y;
      }
    }
  }
}
