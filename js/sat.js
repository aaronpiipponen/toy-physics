// Separating axis test narrowphase for rigid body pairs.
import { bodyOutline } from "./bodies.js";
import { add, sub, scale, dot, length } from "./vec2.js";

function unit(vector) {
  const size = length(vector);
  if (size === 0) return null;
  return { x: vector.x / size, y: vector.y / size };
}

function edgeNormals(outline, axes) {
  const points = outline.points;
  for (let index = 0; index < points.length; index += 1) {
    const from = points[index];
    const to = points[(index + 1) % points.length];
    const normal = unit({ x: -(to.y - from.y), y: to.x - from.x });
    if (normal !== null) axes.push(normal);
  }
}

function vertexDirections(center, outline, axes) {
  for (const point of outline.points) {
    const direction = unit(sub(point, center));
    if (direction !== null) axes.push(direction);
  }
}

function separatingAxes(outlineA, outlineB) {
  const axes = [];
  if (outlineA.kind === "circle" && outlineB.kind === "circle") {
    const between = unit(sub(outlineB.center, outlineA.center));
    axes.push(between === null ? { x: 1, y: 0 } : between);
    return axes;
  }
  if (outlineA.kind === "polygon") {
    edgeNormals(outlineA, axes);
  } else {
    vertexDirections(outlineA.center, outlineB, axes);
  }
  if (outlineB.kind === "polygon") {
    edgeNormals(outlineB, axes);
  } else {
    vertexDirections(outlineB.center, outlineA, axes);
  }
  return axes;
}

function project(outline, axis) {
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

function support(outline, direction) {
  if (outline.kind === "circle") {
    return add(outline.center, scale(direction, outline.radius));
  }
  let best = -Infinity;
  for (const point of outline.points) {
    const value = dot(point, direction);
    if (value > best) best = value;
  }
  let sumX = 0;
  let sumY = 0;
  let count = 0;
  for (const point of outline.points) {
    if (Math.abs(dot(point, direction) - best) <= 1e-9) {
      sumX += point.x;
      sumY += point.y;
      count += 1;
    }
  }
  return { x: sumX / count, y: sumY / count };
}

/**
 * Return the separating axis test contacts for the given `{ a, b }` body pairs in pair order,
 * leaving out separated pairs. Each contact is `{ a, b, normal, penetration, point }`, where
 * `normal` is the unit vector from `a` toward `b`, `penetration` is the positive overlap depth
 * along the normal, and `point` is a world contact point.
 */
export function narrowphaseContacts(pairs) {
  const contacts = [];
  for (const { a, b } of pairs) {
    const outlineA = bodyOutline(a);
    const outlineB = bodyOutline(b);
    let separated = false;
    let bestPenetration = Infinity;
    let bestNormal = null;
    for (const axis of separatingAxes(outlineA, outlineB)) {
      const rangeA = project(outlineA, axis);
      const rangeB = project(outlineB, axis);
      const aToB = rangeA.max - rangeB.min;
      const bToA = rangeB.max - rangeA.min;
      if (aToB <= 0 || bToA <= 0) {
        separated = true;
        break;
      }
      const penetration = Math.min(aToB, bToA);
      if (penetration < bestPenetration) {
        bestPenetration = penetration;
        bestNormal = aToB <= bToA ? axis : { x: -axis.x, y: -axis.y };
      }
    }
    if (separated || bestNormal === null) continue;
    const supportA = support(outlineA, bestNormal);
    const supportB = support(outlineB, { x: -bestNormal.x, y: -bestNormal.y });
    contacts.push({
      a,
      b,
      normal: { x: bestNormal.x, y: bestNormal.y },
      penetration: bestPenetration,
      point: { x: (supportA.x + supportB.x) / 2, y: (supportA.y + supportB.y) / 2 },
    });
  }
  return contacts;
}
