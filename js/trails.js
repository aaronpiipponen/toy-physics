// Transient trail history of recent fixed-tick positions for every particle and body.

/** Number of most recent fixed-tick positions kept per item. */
export const TRAIL_LENGTH = 60;

const trails = new WeakMap();

/**
 * Record the current position of every particle and body as the newest trail point. Each trail is
 * oldest first and holds at most `TRAIL_LENGTH` points, dropping its oldest point beyond that
 * length. Trails are transient view history keyed by the item object.
 */
export function recordTrails(world) {
  for (const particle of world.particles) appendPoint(particle);
  for (const body of world.bodies) appendPoint(body);
}

/**
 * Return the stored trail points for an item, oldest first, or an empty array when the item has no
 * recorded positions.
 */
export function trailFor(item) {
  const trail = trails.get(item);
  return trail === undefined ? [] : trail;
}

function appendPoint(item) {
  let trail = trails.get(item);
  if (trail === undefined) {
    trail = [];
    trails.set(item, trail);
  }
  trail.push({ x: item.position.x, y: item.position.y });
  if (trail.length > TRAIL_LENGTH) trail.shift();
}
