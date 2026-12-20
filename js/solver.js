// The impulse solver for body contacts and floor and wall contacts.
import { bodyOutline, outlineBounds, MATERIALS, wakeBody, isBodyMoving } from "./bodies.js";
import { dot, perpendicular } from "./vec2.js";

/** Rebound speed in world pixels per second below which restitution becomes zero. */
const REST_SPEED = 1;

/** Number of velocity iterations in one solveContacts call. */
const SOLVER_ITERATIONS = 4;

/** Return the support point of an outline in unit direction `direction`. */
function supportPoint(outline, direction) {
  if (outline.kind === "circle") {
    return {
      x: outline.center.x + direction.x * outline.radius,
      y: outline.center.y + direction.y * outline.radius,
    };
  }
  if (outline.kind === "polygon") {
    let maxProjection = -Infinity;
    for (const point of outline.points) {
      const projection = dot(point, direction);
      if (projection > maxProjection) maxProjection = projection;
    }
    let sumX = 0;
    let sumY = 0;
    let count = 0;
    for (const point of outline.points) {
      if (maxProjection - dot(point, direction) <= 1e-9) {
        sumX += point.x;
        sumY += point.y;
        count += 1;
      }
    }
    return { x: sumX / count, y: sumY / count };
  }
  throw new Error(`no support point for outline kind ${outline.kind}`);
}

/** Return the cross product `p.x * q.y - p.y * q.x` of two vectors. */
function cross(p, q) {
  return p.x * q.y - p.y * q.x;
}

/** Return the velocity of the point at offset `r` from the body's position. */
function pointVelocity(body, r) {
  return {
    x: body.velocity.x - body.angularVelocity * r.y,
    y: body.velocity.y + body.angularVelocity * r.x,
  };
}

/** Add an impulse at offset `r` from the body's position to its velocity and angular velocity. */
function applyImpulse(body, r, impulse, invMass, invInertia) {
  body.velocity.x += impulse.x * invMass;
  body.velocity.y += impulse.y * invMass;
  body.angularVelocity += cross(r, impulse) * invInertia;
}

/** Return the friction and restitution pair of two materials. */
function pairProperties(materialA, materialB) {
  return {
    friction: Math.sqrt(materialA.friction * materialB.friction),
    restitution: Math.max(materialA.restitution, materialB.restitution),
  };
}

/** Build the velocity and material work for a body-body contact from its outlines. */
function makeBodyContact(contact, aDynamic, bDynamic) {
  const { a, b, normal, depth } = contact;
  const outlineA = bodyOutline(a);
  const outlineB = bodyOutline(b);
  const supportA = supportPoint(outlineA, normal);
  const supportB = supportPoint(outlineB, { x: -normal.x, y: -normal.y });
  const contactPoint = { x: (supportA.x + supportB.x) / 2, y: (supportA.y + supportB.y) / 2 };
  const pair = pairProperties(MATERIALS[a.material], MATERIALS[b.material]);
  return {
    a,
    b,
    normal,
    depth,
    contactPoint,
    invMassA: aDynamic ? 1 / a.mass : 0,
    invInertiaA: aDynamic ? 1 / a.inertia : 0,
    invMassB: bDynamic ? 1 / b.mass : 0,
    invInertiaB: bDynamic ? 1 / b.inertia : 0,
    friction: pair.friction,
    restitution: pair.restitution,
  };
}

/** Build the velocity and material work for one static surface contact against MATERIALS.default. */
function makeStaticContact(body, outline, normal, depth) {
  const contactPoint = supportPoint(outline, { x: -normal.x, y: -normal.y });
  const pair = pairProperties(MATERIALS[body.material], MATERIALS.default);
  return {
    a: null,
    b: body,
    normal,
    depth,
    contactPoint,
    invMassA: 0,
    invInertiaA: 0,
    invMassB: 1 / body.mass,
    invInertiaB: 1 / body.inertia,
    friction: pair.friction,
    restitution: pair.restitution,
  };
}

/** Apply one contact's normal and friction impulses for one velocity iteration. */
function resolveVelocity(contact) {
  const { a, b, normal, contactPoint, friction, restitution } = contact;
  const rA = a === null ? null : { x: contactPoint.x - a.position.x, y: contactPoint.y - a.position.y };
  const rB = { x: contactPoint.x - b.position.x, y: contactPoint.y - b.position.y };
  const vA = a === null ? { x: 0, y: 0 } : pointVelocity(a, rA);
  const vB = pointVelocity(b, rB);
  const relative = { x: vB.x - vA.x, y: vB.y - vA.y };
  const approach = -dot(relative, normal);
  if (approach <= 0) return;
  let bounce = restitution;
  if (approach * bounce < REST_SPEED) bounce = 0;
  const rnA = a === null ? 0 : cross(rA, normal);
  const rnB = cross(rB, normal);
  const kNormal =
    contact.invMassA +
    contact.invMassB +
    rnA * rnA * contact.invInertiaA +
    rnB * rnB * contact.invInertiaB;
  const jn = ((1 + bounce) * approach) / kNormal;
  const normalImpulse = { x: normal.x * jn, y: normal.y * jn };
  if (a !== null) {
    applyImpulse(a, rA, { x: -normalImpulse.x, y: -normalImpulse.y }, contact.invMassA, contact.invInertiaA);
  }
  applyImpulse(b, rB, normalImpulse, contact.invMassB, contact.invInertiaB);

  const vA2 = a === null ? { x: 0, y: 0 } : pointVelocity(a, rA);
  const vB2 = pointVelocity(b, rB);
  const relative2 = { x: vB2.x - vA2.x, y: vB2.y - vA2.y };
  const tangent = perpendicular(normal);
  const vt = dot(relative2, tangent);
  const rtA = a === null ? 0 : cross(rA, tangent);
  const rtB = cross(rB, tangent);
  const kTangent =
    contact.invMassA +
    contact.invMassB +
    rtA * rtA * contact.invInertiaA +
    rtB * rtB * contact.invInertiaB;
  let jt = -vt / kTangent;
  const limit = friction * jn;
  if (jt > limit) jt = limit;
  else if (jt < -limit) jt = -limit;
  const tangentImpulse = { x: tangent.x * jt, y: tangent.y * jt };
  if (a !== null) {
    applyImpulse(a, rA, { x: -tangentImpulse.x, y: -tangentImpulse.y }, contact.invMassA, contact.invInertiaA);
  }
  applyImpulse(b, rB, tangentImpulse, contact.invMassB, contact.invInertiaB);
}

/** Separate one contact's bodies by its full depth along the normal, splitting by inverse mass. */
function correctPosition(contact) {
  const { a, b, normal, depth } = contact;
  if (depth <= 0) return;
  const inverseMassSum = contact.invMassA + contact.invMassB;
  if (a !== null) {
    const shareA = (depth * contact.invMassA) / inverseMassSum;
    a.position.x -= normal.x * shareA;
    a.position.y -= normal.y * shareA;
  }
  const shareB = (depth * contact.invMassB) / inverseMassSum;
  b.position.x += normal.x * shareB;
  b.position.y += normal.y * shareB;
}

/**
 * Resolve `world.contacts` and the floor and wall contacts of every awake body, then return
 * `world.contacts`. Body contacts resolve in `world.contacts` order, and static contacts resolve in
 * body order with floor, left wall and right wall order per body. A sleeping body is immovable until
 * a moving body wakes it, and a sleeping body gets no static contacts. Positions are corrected once
 * per contact after the velocity iterations.
 */
export function solveContacts(world) {
  const bodyContacts = [];
  for (const contact of world.contacts) {
    const { a, b } = contact;
    if (a.sleeping && b.sleeping) continue;
    let aDynamic = true;
    let bDynamic = true;
    if (a.sleeping) {
      if (isBodyMoving(b)) wakeBody(a);
      else aDynamic = false;
    } else if (b.sleeping) {
      if (isBodyMoving(a)) wakeBody(b);
      else bDynamic = false;
    }
    bodyContacts.push(makeBodyContact(contact, aDynamic, bDynamic));
  }

  const staticContacts = [];
  for (const body of world.bodies) {
    if (body.sleeping) continue;
    const outline = bodyOutline(body);
    const bounds = outlineBounds(outline);
    if (bounds.maxY > world.height) {
      staticContacts.push(makeStaticContact(body, outline, { x: 0, y: -1 }, bounds.maxY - world.height));
    }
    if (bounds.minX < 0) {
      staticContacts.push(makeStaticContact(body, outline, { x: 1, y: 0 }, -bounds.minX));
    }
    if (bounds.maxX > world.width) {
      staticContacts.push(makeStaticContact(body, outline, { x: -1, y: 0 }, bounds.maxX - world.width));
    }
  }

  for (let iteration = 0; iteration < SOLVER_ITERATIONS; iteration += 1) {
    for (const contact of bodyContacts) resolveVelocity(contact);
    for (const contact of staticContacts) resolveVelocity(contact);
  }

  for (const contact of bodyContacts) correctPosition(contact);
  for (const contact of staticContacts) correctPosition(contact);
  return world.contacts;
}
