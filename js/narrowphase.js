// Separating axis test narrowphase yielding contacts for body pairs.
import { bodyOutline } from "./bodies.js";
import { dot, length, sub } from "./vec2.js";

/** Return a unit vector along `vector`, or null when it has zero length. */
function unitVector(vector) {
  const magnitude = length(vector);
  if (magnitude === 0) return null;
  return { x: vector.x / magnitude, y: vector.y / magnitude };
}

/** Return the outward edge normals of a boundary-ordered outline point list. */
function edgeNormals(points) {
  const normals = [];
  for (let index = 0; index < points.length; index += 1) {
    const start = points[index];
    const end = points[(index + 1) % points.length];
    const normal = unitVector({ x: start.y - end.y, y: end.x - start.x });
    if (normal !== null) normals.push(normal);
  }
  return normals;
}

/** Return the projected minimum and maximum of an outline along a unit axis. */
function projectOutline(outline, axis) {
  if (outline.kind === "circle") {
    const center = dot(outline.center, axis);
    return { min: center - outline.radius, max: center + outline.radius };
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

/** Return the outline point farthest along a unit direction. */
function supportPoint(outline, direction) {
  if (outline.kind === "circle") {
    return {
      x: outline.center.x + direction.x * outline.radius,
      y: outline.center.y + direction.y * outline.radius,
    };
  }
  let best = outline.points[0];
  let bestDot = dot(best, direction);
  for (const point of outline.points) {
    const value = dot(point, direction);
    if (value > bestDot) {
      best = point;
      bestDot = value;
    }
  }
  return { x: best.x, y: best.y };
}

/**
 * Return the separating axis test contact of two bodies, or null when any tested axis has no
 * positive overlap. Each contact is `{ a, b, normal, depth, point }`, where `a` and `b` are the
 * given body objects, `normal` is the unit axis pointing from `a` to `b`, `depth` is the smallest
 * positive overlap along the tested axes, and `point` is the world-space midpoint between the
 * support points of `a` along the normal and of `b` along the opposite normal. Circle pairs test
 * the axis between their centers, polygon pairs test the edge normals of both outlines, and a
 * circle-polygon pair tests the polygon edge normals then the axis from the circle center to the
 * nearest polygon vertex. On an equal overlap the first tested axis wins.
 */
export function contactBetween(a, b) {
  const outlineA = bodyOutline(a);
  const outlineB = bodyOutline(b);
  const axes = [];
  if (outlineA.kind === "circle" && outlineB.kind === "circle") {
    const centerAxis = unitVector(sub(outlineB.center, outlineA.center));
    axes.push(centerAxis === null ? { x: 1, y: 0 } : centerAxis);
  } else if (outlineA.kind === "polygon" && outlineB.kind === "polygon") {
    axes.push(...edgeNormals(outlineA.points), ...edgeNormals(outlineB.points));
  } else {
    const polygon = outlineA.kind === "polygon" ? outlineA : outlineB;
    const circle = outlineA.kind === "circle" ? outlineA : outlineB;
    axes.push(...edgeNormals(polygon.points));
    let nearest = polygon.points[0];
    let nearestSquared = Infinity;
    for (const point of polygon.points) {
      const gapX = point.x - circle.center.x;
      const gapY = point.y - circle.center.y;
      const squared = gapX * gapX + gapY * gapY;
      if (squared < nearestSquared) {
        nearestSquared = squared;
        nearest = point;
      }
    }
    const vertexAxis = unitVector({
      x: nearest.x - circle.center.x,
      y: nearest.y - circle.center.y,
    });
    if (vertexAxis !== null) axes.push(vertexAxis);
  }
  let depth = Infinity;
  let bestAxis = null;
  for (const axis of axes) {
    const projectionA = projectOutline(outlineA, axis);
    const projectionB = projectOutline(outlineB, axis);
    const overlap =
      Math.min(projectionA.max, projectionB.max) - Math.max(projectionA.min, projectionB.min);
    if (!(overlap > 0)) return null;
    if (overlap < depth) {
      depth = overlap;
      bestAxis = axis;
    }
  }
  if (bestAxis === null) return null;
  const normal =
    dot(bestAxis, sub(b.position, a.position)) < 0
      ? { x: -bestAxis.x, y: -bestAxis.y }
      : bestAxis;
  const supportA = supportPoint(outlineA, normal);
  const supportB = supportPoint(outlineB, { x: -normal.x, y: -normal.y });
  return {
    a,
    b,
    normal,
    depth,
    point: { x: (supportA.x + supportB.x) / 2, y: (supportA.y + supportB.y) / 2 },
  };
}
