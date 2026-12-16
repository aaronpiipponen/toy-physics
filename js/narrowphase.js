// Separating axis contacts for rigid body pairs in the world.
import { bodyOutline } from "./bodies.js";
import { candidatePairs } from "./spatial-hash.js";
import { add, dot, length, scale, sub } from "./vec2.js";

/** Project a body onto an axis and return its interval as [minimum, maximum]. */
function project(body, outline, axis) {
  if (body.kind === "circle") {
    const center = dot(body.position, axis);
    return [center - body.radius, center + body.radius];
  }
  let minimum = dot(outline[0], axis);
  let maximum = minimum;
  for (const point of outline) {
    const value = dot(point, axis);
    if (value < minimum) minimum = value;
    if (value > maximum) maximum = value;
  }
  return [minimum, maximum];
}

/** Return the unit edge normals of a polygon outline. */
function edgeNormals(outline) {
  const normals = [];
  for (let index = 0; index < outline.length; index += 1) {
    const edge = sub(outline[(index + 1) % outline.length], outline[index]);
    const edgeLength = length(edge);
    if (edgeLength === 0) continue;
    normals.push({ x: -edge.y / edgeLength, y: edge.x / edgeLength });
  }
  return normals;
}

/** Return the support point of a body on a normal for the facing side. */
function supportPoint(body, outline, normal, isA) {
  if (body.kind === "circle") {
    const signed = isA ? normal : scale(normal, -1);
    return add(body.position, scale(signed, body.radius));
  }
  let best = outline[0];
  let bestValue = dot(best, normal);
  for (const point of outline) {
    const value = dot(point, normal);
    if ((isA && value > bestValue) || (!isA && value < bestValue)) {
      best = point;
      bestValue = value;
    }
  }
  return best;
}

/** Return contacts for candidate pairs from the spatial hash, with the normal from a to b. */
export function findContacts(world) {
  const contacts = [];
  for (const [a, b] of candidatePairs(world)) {
    if (a.sleeping && b.sleeping) continue;
    const outlineA = a.kind === "polygon" ? bodyOutline(a) : null;
    const outlineB = b.kind === "polygon" ? bodyOutline(b) : null;
    const axes = [];
    if (outlineA) axes.push(...edgeNormals(outlineA));
    if (outlineB) axes.push(...edgeNormals(outlineB));
    if (a.kind === "circle" && b.kind === "circle") {
      const between = sub(b.position, a.position);
      const distance = length(between);
      axes.push(distance > 0 ? scale(between, 1 / distance) : { x: 1, y: 0 });
    } else if (outlineA && b.kind === "circle") {
      let nearest = outlineA[0];
      let nearestDistance = length(sub(b.position, nearest));
      for (const point of outlineA) {
        const pointDistance = length(sub(b.position, point));
        if (pointDistance < nearestDistance) {
          nearest = point;
          nearestDistance = pointDistance;
        }
      }
      if (nearestDistance > 0) {
        axes.push(scale(sub(b.position, nearest), 1 / nearestDistance));
      }
    } else if (outlineB && a.kind === "circle") {
      let nearest = outlineB[0];
      let nearestDistance = length(sub(a.position, nearest));
      for (const point of outlineB) {
        const pointDistance = length(sub(a.position, point));
        if (pointDistance < nearestDistance) {
          nearest = point;
          nearestDistance = pointDistance;
        }
      }
      if (nearestDistance > 0) {
        axes.push(scale(sub(a.position, nearest), 1 / nearestDistance));
      }
    }
    let depth = Infinity;
    let chosenAxis = null;
    let separated = false;
    for (const axis of axes) {
      const [minA, maxA] = project(a, outlineA, axis);
      const [minB, maxB] = project(b, outlineB, axis);
      const overlap = Math.min(maxA, maxB) - Math.max(minA, minB);
      if (overlap <= 0) {
        separated = true;
        break;
      }
      if (overlap < depth) {
        depth = overlap;
        chosenAxis = axis;
      }
    }
    if (separated || chosenAxis === null) continue;
    let normal = chosenAxis;
    if (dot(normal, sub(b.position, a.position)) < 0) {
      normal = scale(normal, -1);
    }
    const pointA = supportPoint(a, outlineA, normal, true);
    const pointB = supportPoint(b, outlineB, normal, false);
    const point = { x: (pointA.x + pointB.x) / 2, y: (pointA.y + pointB.y) / 2 };
    contacts.push({ a, b, normal, depth, point });
  }
  return contacts;
}
