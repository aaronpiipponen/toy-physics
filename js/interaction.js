// Pointer interaction: grabbable lookup from world geometry and the pointer drag that records grab, move and release events.
import { bodyOutline } from "./bodies.js";
import { recordEvent } from "./events.js";
import { distance } from "./vec2.js";

/** The pointer radius in pixels within which a press grabs an unpinned particle. */
export const GRAB_RADIUS = 24;

/**
 * Return true when the point lies inside the outline, treating points on the edge as inside.
 * Handles `circle` and convex `polygon` outlines and throws on any other kind.
 */
export function outlineContains(outline, point) {
  if (outline.kind === "circle") {
    const dx = point.x - outline.center.x;
    const dy = point.y - outline.center.y;
    return dx * dx + dy * dy <= outline.radius * outline.radius;
  }
  if (outline.kind === "polygon") {
    const points = outline.points;
    if (points.length < 3) return false;
    let edgeSign = 0;
    for (let index = 0; index < points.length; index += 1) {
      const a = points[index];
      const b = points[(index + 1) % points.length];
      const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
      if (cross === 0) continue;
      const sign = cross > 0 ? 1 : -1;
      if (edgeSign === 0) edgeSign = sign;
      else if (edgeSign !== sign) return false;
    }
    return true;
  }
  throw new Error(`unknown outline kind: ${outline.kind}`);
}

/**
 * Return the nearest unpinned particle within `GRAB_RADIUS` pixels of the point, else the nearest
 * body whose `bodyOutline` contains the point, else null.
 */
export function nearestGrabbable(world, point) {
  let nearestParticle = null;
  let nearestParticleDistance = GRAB_RADIUS;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const particleDistance = distance(particle.position, point);
    if (particleDistance <= nearestParticleDistance) {
      nearestParticleDistance = particleDistance;
      nearestParticle = particle;
    }
  }
  if (nearestParticle !== null) return nearestParticle;
  let nearestBody = null;
  let nearestBodyDistance = Infinity;
  for (const body of world.bodies) {
    if (!outlineContains(bodyOutline(body), point)) continue;
    const bodyDistance = distance(body.position, point);
    if (bodyDistance < nearestBodyDistance) {
      nearestBodyDistance = bodyDistance;
      nearestBody = body;
    }
  }
  return nearestBody;
}

/**
 * Register pointer handlers on the canvas that record grab, move and release events for the world
 * returned by `getWorld`. A handler records nothing while the drag is inactive or when a press
 * misses every target. The handlers never write the world directly. Returns a controller whose
 * `setActive(active)` marks the drag active while the Drag tool is selected.
 */
export function createPointerDrag(canvas, getWorld) {
  let active = false;
  let dragPointerId = null;

  function toWorldPoint(event) {
    const world = getWorld();
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    return {
      x: (event.clientX - rect.left) * (world.width / width),
      y: (event.clientY - rect.top) * (world.height / height),
    };
  }

  function onPointerDown(event) {
    if (!active || dragPointerId !== null || event.button !== 0) return;
    const world = getWorld();
    const point = toWorldPoint(event);
    const target = nearestGrabbable(world, point);
    if (target === null) return;
    recordEvent(world, { type: "grab", targetId: target.id, point });
    dragPointerId = event.pointerId;
    canvas.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (event.pointerId !== dragPointerId) return;
    const world = getWorld();
    if (world.grab === null) {
      dragPointerId = null;
      return;
    }
    recordEvent(world, { type: "move", point: toWorldPoint(event) });
  }

  function onPointerUp(event) {
    if (event.pointerId !== dragPointerId) return;
    dragPointerId = null;
    const world = getWorld();
    if (world.grab !== null) recordEvent(world, { type: "release" });
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);

  return {
    setActive(nextActive) {
      active = nextActive;
    },
  };
}
