// Separating axis contact detection between body outlines.
import { bodyOutline } from "./bodies.js";
import { dot, length, sub, perpendicular, normalize } from "./vec2.js";

/** Return the center of an outline: a circle's center or the average of a polygon's points. Throws for another outline kind. */
function outlineCenter(outline) {
  if (outline.kind === "circle") {
    return { x: outline.center.x, y: outline.center.y };
  }
  if (outline.kind === "polygon") {
    let x = 0;
    let y = 0;
    for (const point of outline.points) {
      x += point.x;
      y += point.y;
    }
    return { x: x / outline.points.length, y: y / outline.points.length };
  }
  throw new Error(`no center for outline kind ${outline.kind}`);
}

/** Append the unit left normal of each non-zero polygon edge to `axes`. */
function addEdgeNormals(outline, axes) {
  const points = outline.points;
  for (let index = 0; index < points.length; index += 1) {
    const edge = sub(points[(index + 1) % points.length], points[index]);
    if (edge.x === 0 && edge.y === 0) continue;
    axes.push(normalize(perpendicular(edge)));
  }
}

/** Return the minimum and maximum projection of an outline onto a unit axis. Throws for another outline kind. */
function projectOutline(outline, axis) {
  if (outline.kind === "circle") {
    const center = dot(outline.center, axis);
    return { min: center - outline.radius, max: center + outline.radius };
  }
  if (outline.kind === "polygon") {
    let min = Infinity;
    let max = -Infinity;
    for (const point of outline.points) {
      const value = dot(point, axis);
      if (value < min) min = value;
      if (value > max) max = value;
    }
    return { min, max };
  }
  throw new Error(`no projection for outline kind ${outline.kind}`);
}

/**
 * Return `{ normal, depth }` when two outlines overlap and `null` when they do not. An outline is a
 * circle `{ kind: "circle", center, radius }` or a convex polygon `{ kind: "polygon", points }` with
 * its points in order. `normal` is a unit vector from `outlineA` toward `outlineB`, pointing along
 * `{ x: 1, y: 0 }` for coincident circle centers, and `depth` is the smallest positive separation
 * along the winning axis in world pixels, including when one outline's projection is contained in
 * the other's.
 */
export function outlineContact(outlineA, outlineB) {
  const centerA = outlineCenter(outlineA);
  const centerB = outlineCenter(outlineB);
  if (outlineA.kind === "circle" && outlineB.kind === "circle") {
    const delta = sub(outlineB.center, outlineA.center);
    const centerDistance = length(delta);
    const depth = outlineA.radius + outlineB.radius - centerDistance;
    if (depth <= 0) return null;
    const normal = centerDistance === 0 ? { x: 1, y: 0 } : normalize(delta);
    return { normal, depth };
  }
  const axes = [];
  if (outlineA.kind === "polygon") addEdgeNormals(outlineA, axes);
  if (outlineB.kind === "polygon") addEdgeNormals(outlineB, axes);
  if (outlineA.kind === "circle" || outlineB.kind === "circle") {
    const circle = outlineA.kind === "circle" ? outlineA : outlineB;
    const polygon = outlineA.kind === "polygon" ? outlineA : outlineB;
    let nearest = null;
    let nearestDistance = Infinity;
    for (const point of polygon.points) {
      const pointDistance = length(sub(point, circle.center));
      if (pointDistance < nearestDistance) {
        nearestDistance = pointDistance;
        nearest = point;
      }
    }
    if (nearest !== null && nearestDistance > 0) {
      axes.push(normalize(sub(nearest, circle.center)));
    }
  }
  let depth = Infinity;
  let normal = null;
  for (const axis of axes) {
    const projectionA = projectOutline(outlineA, axis);
    const projectionB = projectOutline(outlineB, axis);
    const overlap = Math.min(
      projectionA.max - projectionB.min,
      projectionB.max - projectionA.min,
    );
    if (overlap <= 0) return null;
    if (overlap < depth) {
      depth = overlap;
      normal = axis;
    }
  }
  if (normal === null) return null;
  if (dot(normal, sub(centerB, centerA)) < 0) {
    normal = { x: -normal.x, y: -normal.y };
  }
  return { normal, depth };
}

/**
 * Replace `world.contacts` with a fresh array and return it. Each entry is `{ a, b, normal, depth }`
 * for an overlapping pair from `world.candidatePairs`, with the pair's body objects in `a` and `b`.
 * Contact order follows the sorted candidate pairs, so it derives from body ids, and the list is
 * rebuilt on every call.
 */
export function detectContacts(world) {
  world.contacts = [];
  for (const pair of world.candidatePairs) {
    const contact = outlineContact(bodyOutline(pair.a), bodyOutline(pair.b));
    if (contact === null) continue;
    world.contacts.push({ a: pair.a, b: pair.b, normal: contact.normal, depth: contact.depth });
  }
  return world.contacts;
}
