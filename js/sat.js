// Separating axis test narrowphase contacts for circle and polygon outlines.
import { add, dot, length, scale, sub } from "./vec2.js";

function normalize(vector) {
  const magnitude = length(vector);
  if (magnitude === 0) return { x: 0, y: 0 };
  return scale(vector, 1 / magnitude);
}

function addScaled(origin, direction, factor) {
  return add(origin, scale(direction, factor));
}

function polygonEdges(points) {
  const edges = [];
  for (let index = 0; index < points.length; index += 1) {
    const start = points[index];
    const end = points[(index + 1) % points.length];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    edges.push({ start, end, normal: normalize({ x: dy, y: -dx }) });
  }
  return edges;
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

function closestPointOnSegment(point, start, end) {
  const edge = sub(end, start);
  const lengthSquared = dot(edge, edge);
  const offset = sub(point, start);
  const t =
    lengthSquared === 0
      ? 0
      : Math.min(1, Math.max(0, dot(offset, edge) / lengthSquared));
  return addScaled(start, edge, t);
}

function circleCircleContact(circleA, circleB) {
  const delta = sub(circleB.center, circleA.center);
  const distance = length(delta);
  if (distance >= circleA.radius + circleB.radius) return null;
  const normal = distance === 0 ? { x: 1, y: 0 } : scale(delta, 1 / distance);
  const penetration = circleA.radius + circleB.radius - distance;
  const point = addScaled(circleA.center, normal, circleA.radius - penetration / 2);
  return { normal, penetration, points: [point] };
}

function circlePolygonContact(circle, polygon) {
  const center = circle.center;
  const edges = polygonEdges(polygon.points);
  let closestPoint = null;
  let closestDistance = Infinity;
  let closestEdge = null;
  for (const edge of edges) {
    const candidate = closestPointOnSegment(center, edge.start, edge.end);
    const distance = length(sub(candidate, center));
    if (distance < closestDistance) {
      closestDistance = distance;
      closestPoint = candidate;
      closestEdge = edge;
    }
  }
  const outside = edges.some(
    (edge) => dot(sub(center, edge.start), edge.normal) > 0,
  );
  if (outside && closestDistance >= circle.radius) return null;
  if (outside) {
    return {
      normal: normalize(sub(closestPoint, center)),
      penetration: circle.radius - closestDistance,
      points: [closestPoint],
    };
  }
  const outward =
    closestDistance > 0
      ? normalize(sub(closestPoint, center))
      : closestEdge.normal;
  return {
    normal: scale(outward, -1),
    penetration: circle.radius + closestDistance,
    points: [closestPoint],
  };
}

function supportFeature(points, direction) {
  let maximum = -Infinity;
  for (const point of points) {
    const projection = dot(point, direction);
    if (projection > maximum) maximum = projection;
  }
  const feature = [];
  for (const point of points) {
    if (maximum - dot(point, direction) <= 1e-9) {
      feature.push({ x: point.x, y: point.y });
    }
  }
  return feature;
}

function tangentInterval(feature, tangent) {
  let min = Infinity;
  let max = -Infinity;
  for (const point of feature) {
    const projection = dot(point, tangent);
    if (projection < min) min = projection;
    if (projection > max) max = projection;
  }
  return { min, max };
}

function supportPointAt(feature, tangent, coordinate) {
  if (feature.length === 1) {
    return { x: feature[0].x, y: feature[0].y };
  }
  const ordered = [...feature].sort(
    (left, right) => dot(left, tangent) - dot(right, tangent),
  );
  const start = ordered[0];
  const end = ordered[ordered.length - 1];
  const startCoordinate = dot(start, tangent);
  const endCoordinate = dot(end, tangent);
  if (endCoordinate === startCoordinate) return { x: start.x, y: start.y };
  const factor = (coordinate - startCoordinate) / (endCoordinate - startCoordinate);
  return add(start, scale(sub(end, start), factor));
}

function polygonPolygonContact(polygonA, polygonB) {
  const pointsA = polygonA.points;
  const pointsB = polygonB.points;
  let best = null;
  for (const points of [pointsA, pointsB]) {
    for (const edge of polygonEdges(points)) {
      const axis = edge.normal;
      const projectionA = projectPoints(pointsA, axis);
      const projectionB = projectPoints(pointsB, axis);
      const pushB = projectionA.max - projectionB.min;
      const pushA = projectionB.max - projectionA.min;
      if (pushB <= 0 || pushA <= 0) return null;
      const candidate =
        pushB <= pushA
          ? { normal: axis, penetration: pushB }
          : { normal: scale(axis, -1), penetration: pushA };
      if (best === null || candidate.penetration < best.penetration) {
        best = candidate;
      }
    }
  }
  const normal = best.normal;
  const penetration = best.penetration;
  const featureA = supportFeature(pointsA, normal);
  const featureB = supportFeature(pointsB, scale(normal, -1));
  const tangent = { x: -normal.y, y: normal.x };
  const intervalA = tangentInterval(featureA, tangent);
  const intervalB = tangentInterval(featureB, tangent);
  const low = Math.max(intervalA.min, intervalB.min);
  const high = Math.min(intervalA.max, intervalB.max);
  if (low > high) {
    const middleB = (intervalB.min + intervalB.max) / 2;
    const clamped = Math.max(intervalA.min, Math.min(intervalA.max, middleB));
    return {
      normal,
      penetration,
      points: [supportPointAt(featureA, tangent, clamped)],
    };
  }
  if (high - low <= 1e-9) {
    return {
      normal,
      penetration,
      points: [supportPointAt(featureA, tangent, low)],
    };
  }
  return {
    normal,
    penetration,
    points: [
      supportPointAt(featureA, tangent, low),
      supportPointAt(featureA, tangent, high),
    ],
  };
}

/**
 * Return the contact between two world-space outlines from `bodyOutline`, or null when they do
 * not overlap. The contact normal is a unit vector from outline A toward outline B, penetration
 * is the positive overlap depth along the normal, and points holds one or two world-space
 * contact points. Inputs are not mutated. Unknown outline kinds throw.
 */
export function contactBetween(outlineA, outlineB) {
  if (outlineA.kind === "circle" && outlineB.kind === "circle") {
    return circleCircleContact(outlineA, outlineB);
  }
  if (outlineA.kind === "circle" && outlineB.kind === "polygon") {
    return circlePolygonContact(outlineA, outlineB);
  }
  if (outlineA.kind === "polygon" && outlineB.kind === "circle") {
    const contact = circlePolygonContact(outlineB, outlineA);
    if (contact === null) return null;
    return {
      normal: scale(contact.normal, -1),
      penetration: contact.penetration,
      points: contact.points,
    };
  }
  if (outlineA.kind === "polygon" && outlineB.kind === "polygon") {
    return polygonPolygonContact(outlineA, outlineB);
  }
  throw new Error(`unknown outline kind: ${outlineA.kind}, ${outlineB.kind}`);
}
