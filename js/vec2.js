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

/** Return the unit vector in the direction of `a`. `a` must be non-zero and the result has length 1. */
export function normalize(a) {
  const magnitude = length(a);
  return { x: a.x / magnitude, y: a.y / magnitude };
}

/** Return `a` turned a quarter turn, the left normal `{ x: -a.y, y: a.x }`. */
export function perpendicular(a) {
  return { x: -a.y, y: a.x };
}
