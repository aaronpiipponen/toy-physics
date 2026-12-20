// Separating axis test narrowphase contacts for circle and polygon outlines.

function subtract(a, b) {
  return { x: a.x - b.x, y: a.y - b.y };
}

function add(a, b) {
  return { x: a.x + b.x, y: a.y + b.y };
}

function scale(vector, factor) {
  return { x: vector.x * factor, y: vector.y * factor };
}

function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

function length(vector) {
  return Math.sqrt(vector.x * vector.x + vector.y * vector.y);
}

function normalize(vector) {
  const magnitude = length(vector);
  if (magnitude === 0) return { x: 0, y: 0 };
  return { x: vector.x / magnitude, y: vector.y / magnitude };
}

function addScaled(origin, direction, factor) {
  return { x: origin.x + direction.x * factor, y: origin.y + direction.y * factor };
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

function averagePoint(points) {
  let sumX = 0;
  let sumY = 0;
  for (const point of points) {
    sumX += point.x;
    sumY += point.y;
  }
  return { x: sumX / points.length, y: sumY / points.length };
}

function closestPointOnSegment(point, start, end) {
  const edge = subtract(end, start);
  const lengthSquared = dot(edge, edge);
  const offset = subtract(point, start);
  const t =
    lengthSquared === 0
      ? 0
      : Math.min(1, Math.max(0, dot(offset, edge) / lengthSquared));
  return addScaled(start, edge, t);
}

function circleCircleContact(circleA, circleB) {
  const delta = subtract(circleB.center, circleA.center);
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
    const distance = length(subtract(candidate, center));
    if (distance < closestDistance) {
      closestDistance = distance;
      closestPoint = candidate;
      closestEdge = edge;
    }
  }
  const outside = edges.some(
    (edge) => dot(subtract(center, edge.start), edge.normal) > 0,
  );
  if (outside && closestDistance >= circle.radius) return null;
  if (outside) {
    return {
      normal: normalize(subtract(closestPoint, center)),
      penetration: circle.radius - closestDistance,
      points: [closestPoint],
    };
  }
  const outward =
    closestDistance > 0
      ? normalize(subtract(closestPoint, center))
      : closestEdge.normal;
  return {
    normal: scale(outward, -1),
    penetration: circle.radius + closestDistance,
    points: [closestPoint],
  };
}

function polygonPolygonContact(polygonA, polygonB) {
  const pointsA = polygonA.points;
  const pointsB = polygonB.points;
  const edgesA = polygonEdges(pointsA);
  const edgesB = polygonEdges(pointsB);
  const axes = [];
  for (const edge of edgesA) axes.push({ edge, owner: "A", normal: edge.normal });
  for (const edge of edgesB) axes.push({ edge, owner: "B", normal: edge.normal });
  let best = null;
  for (const candidate of axes) {
    const projectionA = projectPoints(pointsA, candidate.normal);
    const projectionB = projectPoints(pointsB, candidate.normal);
    const overlap =
      Math.min(projectionA.max, projectionB.max) -
      Math.max(projectionA.min, projectionB.min);
    if (overlap <= 0) return null;
    if (best === null || overlap < best.penetration) {
      best = {
        edge: candidate.edge,
        owner: candidate.owner,
        axis: candidate.normal,
        penetration: overlap,
      };
    }
  }
  const centroidA = averagePoint(pointsA);
  const centroidB = averagePoint(pointsB);
  let normal = best.axis;
  if (dot(subtract(centroidB, centroidA), normal) < 0) normal = scale(normal, -1);
  const referenceEdge = best.edge;
  const referenceOutward = best.owner === "A" ? normal : scale(normal, -1);
  const otherEdges = best.owner === "A" ? edgesB : edgesA;
  let incidentEdge = null;
  let minimumDot = Infinity;
  for (const edge of otherEdges) {
    const alignment = dot(edge.normal, referenceOutward);
    if (alignment < minimumDot) {
      minimumDot = alignment;
      incidentEdge = edge;
    }
  }
  const incidentStart = incidentEdge.start;
  const incidentEnd = incidentEdge.end;
  const incidentDirection = subtract(incidentEnd, incidentStart);
  const referenceDirection = subtract(referenceEdge.end, referenceEdge.start);
  const referenceLengthSquared = dot(referenceDirection, referenceDirection);
  const startProjection = dot(subtract(incidentStart, referenceEdge.start), referenceDirection);
  const endProjection = dot(subtract(incidentEnd, referenceEdge.start), referenceDirection);
  const projectionDelta = endProjection - startProjection;
  let tMin = 0;
  let tMax = 1;
  if (projectionDelta === 0) {
    if (startProjection < 0 || startProjection > referenceLengthSquared) {
      return fallbackContact(normal, best.penetration, incidentStart, incidentEnd);
    }
  } else {
    const tFirst = (0 - startProjection) / projectionDelta;
    const tSecond = (referenceLengthSquared - startProjection) / projectionDelta;
    tMin = Math.max(tMin, Math.min(tFirst, tSecond));
    tMax = Math.min(tMax, Math.max(tFirst, tSecond));
  }
  if (tMin > tMax) {
    return fallbackContact(normal, best.penetration, incidentStart, incidentEnd);
  }
  const clipped = [addScaled(incidentStart, incidentDirection, tMin)];
  if (tMax > tMin) clipped.push(addScaled(incidentStart, incidentDirection, tMax));
  const behindFace = clipped.filter(
    (point) => dot(subtract(point, referenceEdge.start), referenceOutward) <= 0,
  );
  if (behindFace.length > 0) {
    return { normal, penetration: best.penetration, points: behindFace };
  }
  const midpoint =
    clipped.length === 2 ? scale(add(clipped[0], clipped[1]), 0.5) : clipped[0];
  return { normal, penetration: best.penetration, points: [midpoint] };
}

function fallbackContact(normal, penetration, start, end) {
  return {
    normal,
    penetration,
    points: [scale(add(start, end), 0.5)],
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
