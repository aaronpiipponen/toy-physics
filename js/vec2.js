// Pure two dimensional vector helpers on plain values.

/** Return the sum of two points or vectors. */
export function add(a, b) {
  return { x: a.x + b.x, y: a.y + b.y };
}

/** Return the difference `a - b` of two points or vectors. */
export function sub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y };
}

/** Return vector `a` multiplied by a finite scalar factor. */
export function scale(a, factor) {
  return { x: a.x * factor, y: a.y * factor };
}

/** Return the dot product of two vectors. */
export function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

/** Return the Euclidean length of a vector. */
export function length(a) {
  return Math.sqrt(a.x * a.x + a.y * a.y);
}

/** Return the Euclidean distance between two points. */
export function distance(a, b) {
  return length(sub(a, b));
}
