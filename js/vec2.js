// Pure two dimensional vector helpers on plain values.
export function add(a, b) {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scale(a, factor) {
  return { x: a.x * factor, y: a.y * factor };
}

export function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

export function length(a) {
  return Math.sqrt(a.x * a.x + a.y * a.y);
}

export function distance(a, b) {
  return length(sub(a, b));
}

/** Rotate a point by an angle in radians around the origin. */
export function rotate(point, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos };
}
