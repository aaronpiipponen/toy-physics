// The impulse solver for body contacts and floor and wall contacts.
import { bodyOutline, outlineBounds, MATERIALS, wakeBody, isBodyMoving } from "./bodies.js";
import { dot, perpendicular, normalize, sub } from "./vec2.js";

/** Rebound speed in world pixels per second below which restitution becomes zero. */
const REST_SPEED = 1;

/** Number of velocity iterations in one solveContacts call. */
const SOLVER_ITERATIONS = 16;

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

/**
 * Return the non-zero polygon edges of an outline as `{ first, second, normal }` faces. `normal` is
 * the unit left normal of the edge turned outward from the average of the outline's points.
 */
function polygonFaces(outline) {
  const points = outline.points;
  let averageX = 0;
  let averageY = 0;
  for (const point of points) {
    averageX += point.x;
    averageY += point.y;
  }
  averageX /= points.length;
  averageY /= points.length;
  const faces = [];
  for (let index = 0; index < points.length; index += 1) {
    const first = points[index];
    const second = points[(index + 1) % points.length];
    const edge = sub(second, first);
    if (edge.x === 0 && edge.y === 0) continue;
    let normal = normalize(perpendicular(edge));
    const midpoint = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
    if (dot(normal, { x: midpoint.x - averageX, y: midpoint.y - averageY }) < 0) {
      normal = { x: -normal.x, y: -normal.y };
    }
    faces.push({ first, second, normal });
  }
  return faces;
}

/** Return the polygon face most opposed to `referenceNormal`, or `null` for a circle outline. */
function incidentFace(outline, referenceNormal) {
  if (outline.kind !== "polygon") return null;
  let incident = null;
  let smallest = Infinity;
  for (const face of polygonFaces(outline)) {
    const value = dot(face.normal, referenceNormal);
    if (value < smallest) {
      smallest = value;
      incident = face;
    }
  }
  return incident;
}

/**
 * Return the point on the segment from `first` to `second` at tangent coordinate `coordinate`.
 * The fraction along the segment clamps from 0 to 1. When both endpoints have the same tangent
 * coordinate the function returns `first`.
 */
function pointOnSegment(first, second, tangent, coordinate) {
  const firstCoordinate = dot(first, tangent);
  const secondCoordinate = dot(second, tangent);
  if (Math.abs(secondCoordinate - firstCoordinate) <= 1e-12) return first;
  const fraction = Math.max(
    0,
    Math.min(1, (coordinate - firstCoordinate) / (secondCoordinate - firstCoordinate)),
  );
  return {
    x: first.x + (second.x - first.x) * fraction,
    y: first.y + (second.y - first.y) * fraction,
  };
}

/**
 * Return the contact points across the overlap of a reference face and an incident face, each the
 * midpoint of the two face points at a shared tangent coordinate. A separated pair returns one
 * midpoint between the closest endpoints.
 */
function clippedFacePoints(reference, incident, referenceNormal) {
  const tangent = perpendicular(referenceNormal);
  const referenceEnds = [reference.first, reference.second].sort(
    (p, q) => dot(p, tangent) - dot(q, tangent),
  );
  const incidentEnds = [incident.first, incident.second].sort(
    (p, q) => dot(p, tangent) - dot(q, tangent),
  );
  const referenceLowCoordinate = dot(referenceEnds[0], tangent);
  const referenceHighCoordinate = dot(referenceEnds[1], tangent);
  const incidentLowCoordinate = dot(incidentEnds[0], tangent);
  const incidentHighCoordinate = dot(incidentEnds[1], tangent);
  const low = Math.max(referenceLowCoordinate, incidentLowCoordinate);
  const high = Math.min(referenceHighCoordinate, incidentHighCoordinate);
  if (high < low - 1e-9) {
    const pair =
      incidentHighCoordinate < referenceLowCoordinate
        ? [referenceEnds[0], incidentEnds[1]]
        : [referenceEnds[1], incidentEnds[0]];
    return [{ x: (pair[0].x + pair[1].x) / 2, y: (pair[0].y + pair[1].y) / 2 }];
  }
  const coordinates = high - low > 1e-9 ? [low, high] : [(low + high) / 2];
  const points = [];
  for (const coordinate of coordinates) {
    const referencePoint = pointOnSegment(reference.first, reference.second, tangent, coordinate);
    const incidentPoint = pointOnSegment(incident.first, incident.second, tangent, coordinate);
    points.push({
      x: (referencePoint.x + incidentPoint.x) / 2,
      y: (referencePoint.y + incidentPoint.y) / 2,
    });
  }
  return points;
}

/**
 * Return the contact points for a body-body contact. A polygon reference face with a polygon
 * incident face returns the clipped overlap points, otherwise the function returns one midpoint of
 * the two support points.
 */
function manifoldPoints(outlineA, outlineB, normal) {
  let reference = null;
  let other = null;
  if (outlineA.kind === "polygon") {
    for (const face of polygonFaces(outlineA)) {
      if (dot(face.normal, normal) >= 1 - 1e-9) {
        reference = face;
        other = outlineB;
        break;
      }
    }
  }
  if (reference === null && outlineB.kind === "polygon") {
    const opposite = { x: -normal.x, y: -normal.y };
    for (const face of polygonFaces(outlineB)) {
      if (dot(face.normal, opposite) >= 1 - 1e-9) {
        reference = face;
        other = outlineA;
        break;
      }
    }
  }
  if (reference !== null && other.kind === "polygon") {
    const incident = incidentFace(other, reference.normal);
    if (incident !== null) return clippedFacePoints(reference, incident, reference.normal);
  }
  const supportA = supportPoint(outlineA, normal);
  const supportB = supportPoint(outlineB, { x: -normal.x, y: -normal.y });
  return [{ x: (supportA.x + supportB.x) / 2, y: (supportA.y + supportB.y) / 2 }];
}

/** Return the world floor, top, left wall or right wall face for an outward surface normal. */
function staticReferenceFace(normal, world) {
  if (normal.x === 0 && normal.y === -1) {
    return {
      first: { x: 0, y: world.height },
      second: { x: world.width, y: world.height },
      normal: { x: 0, y: -1 },
    };
  }
  if (normal.x === 0 && normal.y === 1) {
    return {
      first: { x: 0, y: 0 },
      second: { x: world.width, y: 0 },
      normal: { x: 0, y: 1 },
    };
  }
  if (normal.x === 1 && normal.y === 0) {
    return {
      first: { x: 0, y: 0 },
      second: { x: 0, y: world.height },
      normal: { x: 1, y: 0 },
    };
  }
  if (normal.x === -1 && normal.y === 0) {
    return {
      first: { x: world.width, y: 0 },
      second: { x: world.width, y: world.height },
      normal: { x: -1, y: 0 },
    };
  }
  throw new Error(`no static face for normal (${normal.x}, ${normal.y})`);
}

/**
 * Return the contact points of an outline against a floor or wall surface. A polygon face returns
 * the clipped face points that penetrate the surface, and a circle, a corner or a polygon with no
 * penetrating face point returns one support point opposite the normal.
 */
function staticPoints(outline, normal, world) {
  if (outline.kind === "polygon") {
    const reference = staticReferenceFace(normal, world);
    const incident = incidentFace(outline, reference.normal);
    if (incident !== null) {
      const clipped = clippedFacePoints(reference, incident, reference.normal);
      const kept = clipped.filter((point) => {
        if (normal.x === 0 && normal.y === -1) return point.y - world.height >= -1e-9;
        if (normal.x === 0 && normal.y === 1) return -point.y >= -1e-9;
        if (normal.x === 1 && normal.y === 0) return -point.x >= -1e-9;
        return point.x - world.width >= -1e-9;
      });
      if (kept.length > 0) return kept;
    }
  }
  return [supportPoint(outline, { x: -normal.x, y: -normal.y })];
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

/**
 * Return the prepared contact point states for a contact's raw points. The restitution approach is
 * fixed from the pre-solve relative velocity and the contact's restitution cutoff, so every velocity
 * iteration solves toward the same target.
 */
function preparePoints(contact, rawPoints) {
  return rawPoints.map((point) => {
    const rA =
      contact.a === null ? null : { x: point.x - contact.a.position.x, y: point.y - contact.a.position.y };
    const rB = { x: point.x - contact.b.position.x, y: point.y - contact.b.position.y };
    const vA = contact.a === null ? { x: 0, y: 0 } : pointVelocity(contact.a, rA);
    const vB = pointVelocity(contact.b, rB);
    const approach = -dot({ x: vB.x - vA.x, y: vB.y - vA.y }, contact.normal);
    const bounce =
      approach > 0 && approach * contact.restitution >= REST_SPEED ? contact.restitution : 0;
    return {
      point,
      normalImpulse: 0,
      tangentImpulse: 0,
      restitutionApproach: -bounce * Math.max(approach, 0),
    };
  });
}

/** Build the velocity and material work for a body-body contact from its outlines. */
function makeBodyContact(contact, aDynamic, bDynamic) {
  const { a, b, normal, depth } = contact;
  const outlineA = bodyOutline(a);
  const outlineB = bodyOutline(b);
  const pair = pairProperties(MATERIALS[a.material], MATERIALS[b.material]);
  const work = {
    a,
    b,
    normal,
    depth,
    invMassA: aDynamic ? 1 / a.mass : 0,
    invInertiaA: aDynamic ? 1 / a.inertia : 0,
    invMassB: bDynamic ? 1 / b.mass : 0,
    invInertiaB: bDynamic ? 1 / b.inertia : 0,
    friction: pair.friction,
    restitution: pair.restitution,
  };
  work.points = preparePoints(work, manifoldPoints(outlineA, outlineB, normal));
  return work;
}

/** Build the velocity and material work for one static surface contact against MATERIALS.default. */
function makeStaticContact(body, outline, normal, depth, world) {
  const pair = pairProperties(MATERIALS[body.material], MATERIALS.default);
  const work = {
    a: null,
    b: body,
    normal,
    depth,
    invMassA: 0,
    invInertiaA: 0,
    invMassB: 1 / body.mass,
    invInertiaB: 1 / body.inertia,
    friction: pair.friction,
    restitution: pair.restitution,
  };
  work.points = preparePoints(work, staticPoints(outline, normal, world));
  return work;
}

/** Resolve one contact's prepared points in array order with accumulated normal and friction impulses. */
function solveContact(contact) {
  const { a, b, normal, friction, invMassA, invInertiaA, invMassB, invInertiaB } = contact;
  const tangent = perpendicular(normal);
  for (const state of contact.points) {
    const rA = a === null ? null : { x: state.point.x - a.position.x, y: state.point.y - a.position.y };
    const rB = { x: state.point.x - b.position.x, y: state.point.y - b.position.y };
    const vA = a === null ? { x: 0, y: 0 } : pointVelocity(a, rA);
    const vB = pointVelocity(b, rB);
    const relative = { x: vB.x - vA.x, y: vB.y - vA.y };
    const approach = -dot(relative, normal);
    const rnA = a === null ? 0 : cross(rA, normal);
    const rnB = cross(rB, normal);
    const kNormal = invMassA + invMassB + rnA * rnA * invInertiaA + rnB * rnB * invInertiaB;
    const deltaNormal = (approach - state.restitutionApproach) / kNormal;
    const previousNormal = state.normalImpulse;
    state.normalImpulse = Math.max(previousNormal + deltaNormal, 0);
    const normalChange = state.normalImpulse - previousNormal;
    const normalImpulse = { x: normal.x * normalChange, y: normal.y * normalChange };
    if (a !== null) {
      applyImpulse(a, rA, { x: -normalImpulse.x, y: -normalImpulse.y }, invMassA, invInertiaA);
    }
    applyImpulse(b, rB, normalImpulse, invMassB, invInertiaB);

    const vA2 = a === null ? { x: 0, y: 0 } : pointVelocity(a, rA);
    const vB2 = pointVelocity(b, rB);
    const relative2 = { x: vB2.x - vA2.x, y: vB2.y - vA2.y };
    const vt = dot(relative2, tangent);
    const rtA = a === null ? 0 : cross(rA, tangent);
    const rtB = cross(rB, tangent);
    const kTangent = invMassA + invMassB + rtA * rtA * invInertiaA + rtB * rtB * invInertiaB;
    const limit = friction * state.normalImpulse;
    const deltaTangent = -vt / kTangent;
    const previousTangent = state.tangentImpulse;
    let nextTangent = previousTangent + deltaTangent;
    if (nextTangent > limit) nextTangent = limit;
    else if (nextTangent < -limit) nextTangent = -limit;
    state.tangentImpulse = nextTangent;
    const tangentChange = nextTangent - previousTangent;
    const tangentImpulse = { x: tangent.x * tangentChange, y: tangent.y * tangentChange };
    if (a !== null) {
      applyImpulse(a, rA, { x: -tangentImpulse.x, y: -tangentImpulse.y }, invMassA, invInertiaA);
    }
    applyImpulse(b, rB, tangentImpulse, invMassB, invInertiaB);
  }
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
 * body order with floor, top, left wall and right wall order per body. Each contact carries one or two
 * points across their shared support region. Velocity iteration resolves every point with accumulated
 * normal and friction impulses, followed by once-per-contact position correction. A sleeping body is
 * immovable until a moving body wakes it, and a sleeping body gets no static contacts.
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
      staticContacts.push(
        makeStaticContact(body, outline, { x: 0, y: -1 }, bounds.maxY - world.height, world),
      );
    }
    if (bounds.minY < 0) {
      staticContacts.push(
        makeStaticContact(body, outline, { x: 0, y: 1 }, -bounds.minY, world),
      );
    }
    if (bounds.minX < 0) {
      staticContacts.push(
        makeStaticContact(body, outline, { x: 1, y: 0 }, -bounds.minX, world),
      );
    }
    if (bounds.maxX > world.width) {
      staticContacts.push(
        makeStaticContact(body, outline, { x: -1, y: 0 }, bounds.maxX - world.width, world),
      );
    }
  }

  for (let iteration = 0; iteration < SOLVER_ITERATIONS; iteration += 1) {
    for (const contact of bodyContacts) solveContact(contact);
    for (const contact of staticContacts) solveContact(contact);
  }

  for (const contact of bodyContacts) correctPosition(contact);
  for (const contact of staticContacts) correctPosition(contact);
  return world.contacts;
}
