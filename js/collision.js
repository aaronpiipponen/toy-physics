// Spatial hash broadphase, separating axis contacts, the impulse solver and sleeping for rigid bodies.
import { MATERIALS, bodyOutline, wakeBody } from "./bodies.js";
import { sub, scale, dot, length } from "./vec2.js";

/** Return the axis-aligned bounds of a body outline. */
function outlineBounds(outline) {
  if (outline.kind === "circle") {
    return {
      minX: outline.center.x - outline.radius,
      maxX: outline.center.x + outline.radius,
      minY: outline.center.y - outline.radius,
      maxY: outline.center.y + outline.radius,
    };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const point of outline.points) {
    if (point.x < minX) minX = point.x;
    if (point.x > maxX) maxX = point.x;
    if (point.y < minY) minY = point.y;
    if (point.y > maxY) maxY = point.y;
  }
  return { minX, maxX, minY, maxY };
}

/** Return candidate body pairs that share a spatial hash cell, sorted by body id. */
export function candidatePairs(bodies, cellSize = 64) {
  const cells = new Map();
  for (const body of bodies) {
    const bounds = outlineBounds(bodyOutline(body));
    const cellMinX = Math.floor(bounds.minX / cellSize);
    const cellMaxX = Math.floor(bounds.maxX / cellSize);
    const cellMinY = Math.floor(bounds.minY / cellSize);
    const cellMaxY = Math.floor(bounds.maxY / cellSize);
    for (let cellX = cellMinX; cellX <= cellMaxX; cellX += 1) {
      for (let cellY = cellMinY; cellY <= cellMaxY; cellY += 1) {
        const key = `${cellX},${cellY}`;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(body);
      }
    }
  }
  const seen = new Set();
  const pairs = [];
  for (const cellBodies of cells.values()) {
    for (let i = 0; i < cellBodies.length; i += 1) {
      for (let j = i + 1; j < cellBodies.length; j += 1) {
        const first = cellBodies[i];
        const second = cellBodies[j];
        if (first === second) continue;
        const low = first.id < second.id ? first : second;
        const high = first.id < second.id ? second : first;
        const key = `${low.id},${high.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        pairs.push([low, high]);
      }
    }
  }
  pairs.sort((p, q) => (p[0].id - q[0].id) || (p[1].id - q[1].id));
  return pairs;
}

/** Return the center of an outline. */
function outlineCenter(outline) {
  if (outline.kind === "circle") return outline.center;
  let x = 0;
  let y = 0;
  for (const point of outline.points) {
    x += point.x;
    y += point.y;
  }
  return { x: x / outline.points.length, y: y / outline.points.length };
}

/** Return unit edge normals of a polygon outline in boundary order. */
function edgeNormals(points) {
  const normals = [];
  for (let index = 0; index < points.length; index += 1) {
    const a = points[index];
    const b = points[(index + 1) % points.length];
    const edge = sub(b, a);
    const edgeLength = length(edge);
    normals.push({ x: -edge.y / edgeLength, y: edge.x / edgeLength });
  }
  return normals;
}

/** Project an outline on an axis to its minimum and maximum values. */
function project(outline, axis) {
  if (outline.kind === "circle") {
    const centerDot = dot(outline.center, axis);
    return { min: centerDot - outline.radius, max: centerDot + outline.radius };
  }
  let min = Infinity;
  let max = -Infinity;
  for (const point of outline.points) {
    const value = dot(point, axis);
    if (value < min) min = value;
    if (value > max) max = value;
  }
  return { min, max };
}

/** Return the support point of an outline in a direction. */
function support(outline, direction) {
  if (outline.kind === "circle") {
    return {
      x: outline.center.x + direction.x * outline.radius,
      y: outline.center.y + direction.y * outline.radius,
    };
  }
  let bestDot = dot(outline.points[0], direction);
  for (let index = 1; index < outline.points.length; index += 1) {
    const value = dot(outline.points[index], direction);
    if (value > bestDot) bestDot = value;
  }
  let x = 0;
  let y = 0;
  let count = 0;
  for (const point of outline.points) {
    if (bestDot - dot(point, direction) <= 1e-9) {
      x += point.x;
      y += point.y;
      count += 1;
    }
  }
  return { x: x / count, y: y / count };
}

/** Build a contact from the winning axis, depth and pair outlines. */
function makeContact(a, b, outlineA, outlineB, axis, depth) {
  let normal = axis;
  const centerDot = dot(normal, sub(outlineCenter(outlineB), outlineCenter(outlineA)));
  if (centerDot < 0) {
    normal = scale(normal, -1);
  } else if (centerDot === 0) {
    const projA = project(outlineA, axis);
    const projB = project(outlineB, axis);
    if (projA.max - projB.min > projB.max - projA.min) {
      normal = scale(normal, -1);
    }
  }
  const supportA = support(outlineA, normal);
  const supportB = support(outlineB, scale(normal, -1));
  return {
    a,
    b,
    normal,
    depth,
    point: { x: (supportA.x + supportB.x) / 2, y: (supportA.y + supportB.y) / 2 },
  };
}

/** Test a pair on candidate axes and return a contact or null. */
function testAxes(a, b, outlineA, outlineB, axes) {
  let bestAxis = null;
  let bestOverlap = Infinity;
  for (const axis of axes) {
    const projA = project(outlineA, axis);
    const projB = project(outlineB, axis);
    if (projA.max < projB.min || projB.max < projA.min) return null;
    const overlap = Math.min(projA.max - projB.min, projB.max - projA.min);
    if (overlap < bestOverlap) {
      bestOverlap = overlap;
      bestAxis = axis;
    }
  }
  return makeContact(a, b, outlineA, outlineB, bestAxis, bestOverlap);
}

/** Return the contact for one body pair, or null when the pair separates. */
function pairContact(a, b) {
  const outlineA = bodyOutline(a);
  const outlineB = bodyOutline(b);
  if (outlineA.kind === "circle" && outlineB.kind === "circle") {
    const delta = sub(outlineB.center, outlineA.center);
    const distance = length(delta);
    const depth = outlineA.radius + outlineB.radius - distance;
    if (depth < 0) return null;
    const normal = distance > 0 ? scale(delta, 1 / distance) : { x: 1, y: 0 };
    const supportA = support(outlineA, normal);
    const supportB = support(outlineB, scale(normal, -1));
    return {
      a,
      b,
      normal,
      depth,
      point: { x: (supportA.x + supportB.x) / 2, y: (supportA.y + supportB.y) / 2 },
    };
  }
  if (outlineA.kind === "polygon" && outlineB.kind === "polygon") {
    const axes = [...edgeNormals(outlineA.points), ...edgeNormals(outlineB.points)];
    return testAxes(a, b, outlineA, outlineB, axes);
  }
  const circle = outlineA.kind === "circle" ? outlineA : outlineB;
  const polygon = outlineA.kind === "polygon" ? outlineA : outlineB;
  const axes = edgeNormals(polygon.points);
  let closest = null;
  let closestDistance = Infinity;
  for (let index = 0; index < polygon.points.length; index += 1) {
    const p = polygon.points[index];
    const q = polygon.points[(index + 1) % polygon.points.length];
    const edge = sub(q, p);
    const edgeSquared = dot(edge, edge);
    let t = edgeSquared > 0 ? dot(sub(circle.center, p), edge) / edgeSquared : 0;
    t = Math.max(0, Math.min(1, t));
    const point = { x: p.x + t * edge.x, y: p.y + t * edge.y };
    const distance = length(sub(circle.center, point));
    if (distance < closestDistance) {
      closest = point;
      closestDistance = distance;
    }
  }
  if (closestDistance > 0) {
    axes.push(scale(sub(circle.center, closest), 1 / closestDistance));
  } else {
    axes.push(axes[0]);
  }
  return testAxes(a, b, outlineA, outlineB, axes);
}

/** Return contacts for candidate body pairs in sorted pair order. */
export function findContacts(bodies) {
  const contacts = [];
  for (const [a, b] of candidatePairs(bodies)) {
    const contact = pairContact(a, b);
    if (contact) contacts.push(contact);
  }
  return contacts;
}

/** Resolve body contacts with sequential impulses and update sleeping state for one step. */
export function solveContacts(world, dt) {
  const grabTarget = world.grab ? world.grab.target : null;
  function invMass(body) {
    return body.sleeping || body === grabTarget ? 0 : 1 / body.mass;
  }
  function invInertia(body) {
    return body.sleeping || body === grabTarget ? 0 : 1 / body.inertia;
  }
  function cross(a, b) {
    return a.x * b.y - a.y * b.x;
  }
  function pointVelocity(body, r) {
    return {
      x: body.velocity.x - body.angularVelocity * r.y,
      y: body.velocity.y + body.angularVelocity * r.x,
    };
  }
  for (let pass = 0; pass < 4; pass += 1) {
    for (const contact of findContacts(world.bodies)) {
      const { a, b, normal, depth, point } = contact;
      if (a.sleeping && b.sleeping) continue;
      if (a.sleeping && length(b.velocity) > 20) wakeBody(a);
      if (b.sleeping && length(a.velocity) > 20) wakeBody(b);
      const invMassA = invMass(a);
      const invMassB = invMass(b);
      const invInertiaA = invInertia(a);
      const invInertiaB = invInertia(b);
      const totalInv = invMassA + invMassB;
      if (totalInv > 0 && depth > 0) {
        const correctionA = scale(normal, -depth * invMassA / totalInv);
        a.position.x += correctionA.x;
        a.position.y += correctionA.y;
        const correctionB = scale(normal, depth * invMassB / totalInv);
        b.position.x += correctionB.x;
        b.position.y += correctionB.y;
      }
      const rA = sub(point, a.position);
      const rB = sub(point, b.position);
      const rel = sub(pointVelocity(b, rB), pointVelocity(a, rA));
      const vn = dot(rel, normal);
      const denomN = invMassA + invMassB
        + cross(rA, normal) ** 2 * invInertiaA
        + cross(rB, normal) ** 2 * invInertiaB;
      if (vn >= 0 || denomN === 0) continue;
      const friction = (MATERIALS[a.material].friction + MATERIALS[b.material].friction) / 2;
      const restitution = Math.max(MATERIALS[a.material].restitution, MATERIALS[b.material].restitution);
      const e = -vn > 1 ? restitution : 0;
      const jn = -(1 + e) * vn / denomN;
      const impulseA = scale(normal, jn);
      a.velocity.x -= impulseA.x * invMassA;
      a.velocity.y -= impulseA.y * invMassA;
      a.angularVelocity -= cross(rA, impulseA) * invInertiaA;
      b.velocity.x += impulseA.x * invMassB;
      b.velocity.y += impulseA.y * invMassB;
      b.angularVelocity += cross(rB, impulseA) * invInertiaB;
      const relAfter = sub(pointVelocity(b, rB), pointVelocity(a, rA));
      const tangent = { x: -normal.y, y: normal.x };
      const vt = dot(relAfter, tangent);
      const denomT = invMassA + invMassB
        + cross(rA, tangent) ** 2 * invInertiaA
        + cross(rB, tangent) ** 2 * invInertiaB;
      if (denomT > 0) {
        let jt = -vt / denomT;
        const limit = friction * jn;
        jt = Math.max(-limit, Math.min(limit, jt));
        const frictionImpulse = scale(tangent, jt);
        a.velocity.x -= frictionImpulse.x * invMassA;
        a.velocity.y -= frictionImpulse.y * invMassA;
        a.angularVelocity -= cross(rA, frictionImpulse) * invInertiaA;
        b.velocity.x += frictionImpulse.x * invMassB;
        b.velocity.y += frictionImpulse.y * invMassB;
        b.angularVelocity += cross(rB, frictionImpulse) * invInertiaB;
      }
    }
  }
  for (const body of world.bodies) {
    if (body === grabTarget) {
      body.sleeping = false;
      body.restTimer = 0;
    } else if (length(body.velocity) < 5 && Math.abs(body.angularVelocity) < 0.1) {
      body.restTimer += dt;
      if (body.restTimer >= 0.5) body.sleeping = true;
    } else {
      body.restTimer = 0;
    }
  }
}
