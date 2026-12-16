// Spatial hash broadphase and separating axis narrowphase for rigid bodies.

/** Return the default spatial hash cell edge length in world pixels. */
export const HASH_CELL_SIZE = 64;

/** Build a spatial hash of body AABBs with the given cell edge length in pixels; the hash is rebuilt for one step. */
export function buildSpatialHash(bodies, cellSize = HASH_CELL_SIZE) {
  const buckets = new Map();
  for (const body of bodies) {
    const radius = body.radius;
    const minX = Math.floor((body.position.x - radius) / cellSize);
    const maxX = Math.floor((body.position.x + radius) / cellSize);
    const minY = Math.floor((body.position.y - radius) / cellSize);
    const maxY = Math.floor((body.position.y + radius) / cellSize);
    for (let cy = minY; cy <= maxY; cy += 1) {
      for (let cx = minX; cx <= maxX; cx += 1) {
        const key = `${cx},${cy}`;
        let bucket = buckets.get(key);
        if (bucket === undefined) {
          bucket = [];
          buckets.set(key, bucket);
        }
        bucket.push(body);
      }
    }
  }
  return { cellSize, buckets };
}

/** Return unique body pairs sharing a hash cell, each ordered by lower body id and sorted deterministically by id. */
export function candidatePairs(hash) {
  const seen = new Set();
  const pairs = [];
  for (const bucket of hash.buckets.values()) {
    for (let i = 0; i < bucket.length; i += 1) {
      const first = bucket[i];
      for (let j = i + 1; j < bucket.length; j += 1) {
        const second = bucket[j];
        const low = first.id < second.id ? first : second;
        const high = first.id < second.id ? second : first;
        const key = `${low.id}:${high.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        pairs.push([low, high]);
      }
    }
  }
  pairs.sort((left, right) => left[0].id - right[0].id || left[1].id - right[1].id);
  return pairs;
}

/** Return a polygon body's vertices in world space after its rotation and translation. */
export function worldVertices(body) {
  const cos = Math.cos(body.angle);
  const sin = Math.sin(body.angle);
  const vertices = new Array(body.vertices.length);
  for (let index = 0; index < body.vertices.length; index += 1) {
    const vertex = body.vertices[index];
    vertices[index] = {
      x: body.position.x + vertex.x * cos - vertex.y * sin,
      y: body.position.y + vertex.x * sin + vertex.y * cos,
    };
  }
  return vertices;
}

function project(vertices, axis) {
  let min = vertices[0].x * axis.x + vertices[0].y * axis.y;
  let max = min;
  for (let index = 1; index < vertices.length; index += 1) {
    const value = vertices[index].x * axis.x + vertices[index].y * axis.y;
    if (value < min) min = value;
    if (value > max) max = value;
  }
  return { min, max };
}

function pointInConvex(point, vertices, tolerance = 0.75) {
  let sign = 0;
  for (let index = 0; index < vertices.length; index += 1) {
    const a = vertices[index];
    const b = vertices[(index + 1) % vertices.length];
    const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
    if (Math.abs(cross) <= tolerance * Math.hypot(b.x - a.x, b.y - a.y)) continue;
    const current = Math.sign(cross);
    if (sign === 0) sign = current;
    else if (sign !== current) return false;
  }
  return true;
}

/** Return a contact manifold for two convex polygons, or null when a separating axis exists. */
export function satContact(polygonA, polygonB) {
  const verticesA = worldVertices(polygonA);
  const verticesB = worldVertices(polygonB);
  let bestOverlap = Infinity;
  let bestAxis = null;
  const tests = [
    [verticesA, polygonA, polygonB],
    [verticesB, polygonB, polygonA],
  ];
  for (const [source] of tests) {
    for (let index = 0; index < source.length; index += 1) {
      const a = source[index];
      const b = source[(index + 1) % source.length];
      const edgeX = b.x - a.x;
      const edgeY = b.y - a.y;
      const length = Math.hypot(edgeX, edgeY);
      if (length === 0) continue;
      const axis = { x: edgeY / length, y: -edgeX / length };
      const projectionA = project(verticesA, axis);
      const projectionB = project(verticesB, axis);
      const overlap = Math.min(projectionA.max, projectionB.max) - Math.max(projectionA.min, projectionB.min);
      if (overlap <= 0) return null;
      if (overlap < bestOverlap) {
        bestOverlap = overlap;
        bestAxis = axis;
      }
    }
  }
  const centerDelta = {
    x: polygonB.position.x - polygonA.position.x,
    y: polygonB.position.y - polygonA.position.y,
  };
  if (bestAxis.x * centerDelta.x + bestAxis.y * centerDelta.y < 0) {
    bestAxis = { x: -bestAxis.x, y: -bestAxis.y };
  }
  const points = [];
  const addPoint = (point) => {
    for (const existing of points) {
      if (Math.hypot(existing.x - point.x, existing.y - point.y) < 0.5) return;
    }
    points.push({ x: point.x, y: point.y });
  };
  for (const vertex of verticesB) if (pointInConvex(vertex, verticesA)) addPoint(vertex);
  for (const vertex of verticesA) if (pointInConvex(vertex, verticesB)) addPoint(vertex);
  if (points.length > 4) points.length = 4;
  if (points.length === 0) {
    points.push({
      x: (polygonA.position.x + polygonB.position.x) * 0.5,
      y: (polygonA.position.y + polygonB.position.y) * 0.5,
    });
  }
  return {
    a: polygonA,
    b: polygonB,
    normal: bestAxis,
    penetration: bestOverlap,
    points,
  };
}

/** Return a contact manifold for two circles, or null when their discs do not overlap. */
export function circleCircleContact(circleA, circleB) {
  const dx = circleB.position.x - circleA.position.x;
  const dy = circleB.position.y - circleA.position.y;
  const distance = Math.hypot(dx, dy);
  const radiusSum = circleA.radius + circleB.radius;
  if (distance >= radiusSum) return null;
  const normal = distance === 0 ? { x: 0, y: -1 } : { x: dx / distance, y: dy / distance };
  const penetration = radiusSum - distance;
  const point = {
    x: circleA.position.x + normal.x * (circleA.radius - penetration * 0.5),
    y: circleA.position.y + normal.y * (circleA.radius - penetration * 0.5),
  };
  return { a: circleA, b: circleB, normal, penetration, points: [point] };
}

function closestPointOnSegment(point, a, b) {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const lengthSquared = abx * abx + aby * aby;
  let t = lengthSquared === 0 ? 0 : ((point.x - a.x) * abx + (point.y - a.y) * aby) / lengthSquared;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  return { x: a.x + abx * t, y: a.y + aby * t };
}

/** Return a contact manifold for a circle and a convex polygon, or null when they do not overlap. */
export function circlePolygonContact(circle, polygon) {
  const vertices = worldVertices(polygon);
  const center = circle.position;
  const inside = pointInConvex(center, vertices, 0);
  let closest = null;
  let closestDistance = Infinity;
  for (let index = 0; index < vertices.length; index += 1) {
    const candidate = closestPointOnSegment(center, vertices[index], vertices[(index + 1) % vertices.length]);
    const distance = Math.hypot(candidate.x - center.x, candidate.y - center.y);
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = candidate;
    }
  }
  if (!inside && closestDistance >= circle.radius) return null;
  let normal;
  let penetration;
  if (inside) {
    penetration = circle.radius + closestDistance;
    normal =
      closestDistance === 0
        ? { x: 0, y: -1 }
        : { x: (center.x - closest.x) / closestDistance, y: (center.y - closest.y) / closestDistance };
  } else {
    penetration = circle.radius - closestDistance;
    normal =
      closestDistance === 0
        ? { x: 0, y: -1 }
        : { x: (closest.x - center.x) / closestDistance, y: (closest.y - center.y) / closestDistance };
  }
  return { a: circle, b: polygon, normal, penetration, points: [{ x: closest.x, y: closest.y }] };
}

/** Return a contact manifold for two bodies ordered from `a` to `b`, or null when they do not touch. */
export function contactBetween(a, b) {
  if (a.kind === "circle" && b.kind === "circle") return circleCircleContact(a, b);
  if (a.kind === "polygon" && b.kind === "polygon") return satContact(a, b);
  if (a.kind === "circle" && b.kind === "polygon") return circlePolygonContact(a, b);
  const manifold = circlePolygonContact(b, a);
  if (manifold === null) return null;
  return {
    a,
    b,
    normal: { x: -manifold.normal.x, y: -manifold.normal.y },
    penetration: manifold.penetration,
    points: manifold.points,
  };
}

/** Return whether a point lies inside a body's circle or convex polygon outline. */
export function pointInBody(body, point) {
  if (body.kind === "circle") {
    return Math.hypot(point.x - body.position.x, point.y - body.position.y) <= body.radius;
  }
  return pointInConvex(point, worldVertices(body), 0);
}
