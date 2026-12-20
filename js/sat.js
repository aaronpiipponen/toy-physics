// Separating axis test narrowphase returning contacts for circle and polygon bodies.
import { bodyOutline } from "./bodies.js";
import { add, dot, length, scale, sub } from "./vec2.js";

function normalize(vector) {
  const size = length(vector);
  if (size === 0) return { x: 1, y: 0 };
  return { x: vector.x / size, y: vector.y / size };
}

function buildShape(body) {
  const outline = bodyOutline(body);
  if (outline.kind === "circle") {
    return {
      kind: "circle",
      center: outline.center,
      radius: outline.radius,
    };
  }
  const points = outline.points;
  let doubleArea = 0;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const next = points[(index + 1) % points.length];
    doubleArea += current.x * next.y - next.x * current.y;
  }
  const orientation = doubleArea >= 0 ? 1 : -1;
  const edges = [];
  for (let index = 0; index < points.length; index += 1) {
    const p1 = points[index];
    const p2 = points[(index + 1) % points.length];
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    edges.push({
      p1,
      p2,
      normal: normalize({ x: dy * orientation, y: -dx * orientation }),
    });
  }
  return {
    kind: "polygon",
    points,
    edges,
    center: { x: body.position.x, y: body.position.y },
  };
}

function closestPointOnSegment(point, p1, p2) {
  const edge = sub(p2, p1);
  const edgeLengthSq = dot(edge, edge);
  if (edgeLengthSq === 0) return { x: p1.x, y: p1.y };
  const t = Math.min(1, Math.max(0, dot(sub(point, p1), edge) / edgeLengthSq));
  return add(p1, scale(edge, t));
}

function circleCircleContact(a, b) {
  const delta = sub(b.center, a.center);
  const distance = length(delta);
  const sumRadii = a.radius + b.radius;
  if (distance > sumRadii) return null;
  const normal = distance === 0 ? { x: 1, y: 0 } : { x: delta.x / distance, y: delta.y / distance };
  const penetration = sumRadii - distance;
  const point = add(a.center, scale(normal, a.radius - penetration / 2));
  return { normal, penetration, points: [point] };
}

function circlePolygonContact(circle, polygon, circleIsFirst) {
  const center = circle.center;
  let inside = true;
  for (const edge of polygon.edges) {
    if (dot(edge.normal, sub(center, edge.p1)) > 0) {
      inside = false;
      break;
    }
  }
  let closestPoint = null;
  let closestDistanceSq = Infinity;
  let closestEdgeNormal = null;
  for (const edge of polygon.edges) {
    const candidate = closestPointOnSegment(center, edge.p1, edge.p2);
    const offset = sub(candidate, center);
    const distanceSq = dot(offset, offset);
    if (distanceSq < closestDistanceSq) {
      closestDistanceSq = distanceSq;
      closestPoint = candidate;
      closestEdgeNormal = edge.normal;
    }
  }
  let baseNormal;
  let penetration;
  if (inside) {
    let leastDistance = Infinity;
    let leastNormal = closestEdgeNormal;
    for (const edge of polygon.edges) {
      const distance = -dot(edge.normal, sub(center, edge.p1));
      if (distance < leastDistance) {
        leastDistance = distance;
        leastNormal = edge.normal;
      }
    }
    baseNormal = leastNormal;
    penetration = circle.radius + leastDistance;
  } else {
    const distance = Math.sqrt(closestDistanceSq);
    if (distance > circle.radius) return null;
    penetration = circle.radius - distance;
    if (distance === 0) baseNormal = closestEdgeNormal;
    else baseNormal = normalize(sub(center, closestPoint));
  }
  const normal = circleIsFirst ? { x: -baseNormal.x, y: -baseNormal.y } : baseNormal;
  return { normal, penetration, points: [{ x: closestPoint.x, y: closestPoint.y }] };
}

function projectPoints(points, axis) {
  let min = Infinity;
  let max = -Infinity;
  for (const point of points) {
    const projection = dot(point, axis);
    if (projection < min) min = projection;
    if (projection > max) max = projection;
  }
  return { min, max };
}

function clipSegmentToHalfPlane(p1, p2, planePoint, planeNormal) {
  const d1 = dot(planeNormal, sub(p1, planePoint));
  const d2 = dot(planeNormal, sub(p2, planePoint));
  const inside1 = d1 >= 0;
  const inside2 = d2 >= 0;
  if (inside1 && inside2) return [p1, p2];
  if (!inside1 && !inside2) return [];
  const fraction = d1 / (d1 - d2);
  const intersection = add(p1, scale(sub(p2, p1), fraction));
  if (inside1) return [p1, intersection];
  return [intersection, p2];
}

function polygonPolygonContact(first, second) {
  let best = null;
  const testAxes = (shape, source) => {
    for (let index = 0; index < shape.edges.length; index += 1) {
      const axis = shape.edges[index].normal;
      const intervalA = projectPoints(first.points, axis);
      const intervalB = projectPoints(second.points, axis);
      const overlap = Math.min(intervalA.max, intervalB.max) - Math.max(intervalA.min, intervalB.min);
      if (overlap < 0) return false;
      if (best === null || overlap < best.overlap) {
        best = { axis, overlap, source };
      }
    }
    return true;
  };
  if (!testAxes(first, "first")) return null;
  if (!testAxes(second, "second")) return null;
  if (best === null) return null;
  const centerDelta = sub(second.center, first.center);
  const alignment = dot(best.axis, centerDelta);
  let sign;
  if (alignment > 0) sign = 1;
  else if (alignment < 0) sign = -1;
  else sign = best.source === "first" ? 1 : -1;
  const normal = sign === 1 ? { x: best.axis.x, y: best.axis.y } : { x: -best.axis.x, y: -best.axis.y };
  const reference = best.source === "first" ? first : second;
  const incident = best.source === "first" ? second : first;
  const targetNormal = best.source === "first" ? normal : { x: -normal.x, y: -normal.y };
  let referenceFace = reference.edges[0];
  let bestFaceAlignment = -Infinity;
  for (const edge of reference.edges) {
    const faceAlignment = dot(edge.normal, targetNormal);
    if (faceAlignment > bestFaceAlignment) {
      bestFaceAlignment = faceAlignment;
      referenceFace = edge;
    }
  }
  const referenceNormal = referenceFace.normal;
  let incidentFace = incident.edges[0];
  let worstAlignment = Infinity;
  for (const edge of incident.edges) {
    const faceAlignment = dot(edge.normal, referenceNormal);
    if (faceAlignment < worstAlignment) {
      worstAlignment = faceAlignment;
      incidentFace = edge;
    }
  }
  const tangent = normalize(sub(referenceFace.p2, referenceFace.p1));
  const referenceLength = length(sub(referenceFace.p2, referenceFace.p1));
  let clipped = clipSegmentToHalfPlane(incidentFace.p1, incidentFace.p2, referenceFace.p1, tangent);
  if (clipped.length === 0) return null;
  clipped = clipSegmentToHalfPlane(
    clipped[0],
    clipped[1],
    add(referenceFace.p1, scale(tangent, referenceLength)),
    { x: -tangent.x, y: -tangent.y },
  );
  if (clipped.length === 0) return null;
  const points = clipped.filter(
    (point) => dot(referenceNormal, sub(point, referenceFace.p1)) <= 1e-9,
  );
  if (points.length === 0) return null;
  return { normal, penetration: best.overlap, points };
}

/**
 * Return the contact between two bodies, or null when they do not overlap. The returned pair is
 * ordered with `a.id < b.id`, `normal` is the unit vector from `a` toward `b`, `penetration` is the
 * overlap depth along `normal`, and `points` holds one or two world-space contact points.
 */
export function satContact(a, b) {
  const reversed = a.id > b.id;
  const firstBody = reversed ? b : a;
  const secondBody = reversed ? a : b;
  const first = buildShape(firstBody);
  const second = buildShape(secondBody);
  let result;
  if (first.kind === "circle" && second.kind === "circle") {
    result = circleCircleContact(first, second);
  } else if (first.kind === "circle") {
    result = circlePolygonContact(first, second, true);
  } else if (second.kind === "circle") {
    result = circlePolygonContact(second, first, false);
  } else {
    result = polygonPolygonContact(first, second);
  }
  if (result === null) return null;
  return {
    a: firstBody,
    b: secondBody,
    normal: result.normal,
    penetration: result.penetration,
    points: result.points,
  };
}
