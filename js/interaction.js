// Pointer hit testing and the canvas drag handlers that record grab, move and release events.
import { bodyOutline } from "./bodies.js";
import { recordEvent } from "./events.js";

const GRAB_RADIUS = 24;

/**
 * Return true when the point lies inside a circle outline's radius or inside a convex polygon
 * outline's vertices. A polygon outline carries `points`, its world-space vertices in order around
 * the polygon. Throws on an outline kind it does not know.
 */
export function outlineContains(outline, point) {
  if (outline.kind === "circle") {
    const dx = point.x - outline.center.x;
    const dy = point.y - outline.center.y;
    return dx * dx + dy * dy <= outline.radius * outline.radius;
  }
  if (outline.kind === "polygon") return polygonContains(outline.points, point);
  throw new Error(`no outline kind ${outline.kind}`);
}

/**
 * Return the nearest unpinned particle within 24 pixels of the point, else the nearest body whose
 * `bodyOutline` contains the point, else null. Bodies are ranked by the distance from the point to
 * the outline center.
 */
export function nearestGrabbable(world, point) {
  let nearestParticle = null;
  let nearestParticleDistance = Infinity;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const distance = Math.hypot(particle.position.x - point.x, particle.position.y - point.y);
    if (distance <= GRAB_RADIUS && distance < nearestParticleDistance) {
      nearestParticle = particle;
      nearestParticleDistance = distance;
    }
  }
  if (nearestParticle !== null) return nearestParticle;
  let nearestBody = null;
  let nearestBodyDistance = Infinity;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    if (!outlineContains(outline, point)) continue;
    const center = outlineCenter(outline);
    const distance = Math.hypot(center.x - point.x, center.y - point.y);
    if (distance < nearestBodyDistance) {
      nearestBody = body;
      nearestBodyDistance = distance;
    }
  }
  return nearestBody;
}

/**
 * Create the canvas drag controller. `setActive(true)` attaches the pointer handlers and
 * `setActive(false)` detaches them and records the release of a drag in progress. A press over a
 * grabbable target records `{ type: "grab", targetId, point }`, each held move records
 * `{ type: "move", point }` and the release records `{ type: "release" }`. A drag ends without
 * recording an event when `getWorld()` returns a different world than the one that recorded its
 * grab. The handlers call only `recordEvent` and read the current world through `getWorld()`.
 */
export function createPointerDrag(canvas, getWorld) {
  let active = false;
  let drag = null;

  function worldPoint(event, world) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (world.width / rect.width),
      y: (event.clientY - rect.top) * (world.height / rect.height),
    };
  }

  function finishDrag(recordRelease) {
    const { pointerId } = drag;
    drag = null;
    if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    if (recordRelease) recordEvent(getWorld(), { type: "release" });
  }

  function onPointerDown(event) {
    if (event.button !== 0 || drag !== null) return;
    const world = getWorld();
    const point = worldPoint(event, world);
    const target = nearestGrabbable(world, point);
    if (target === null) return;
    drag = { pointerId: event.pointerId, targetId: target.id, world };
    canvas.setPointerCapture(event.pointerId);
    recordEvent(world, { type: "grab", targetId: target.id, point });
  }

  function onPointerMove(event) {
    if (drag === null || event.pointerId !== drag.pointerId) return;
    const world = getWorld();
    if (world !== drag.world) {
      // A reset creates a fresh world with a null grab, so a held drag ends without recording an event.
      finishDrag(false);
      return;
    }
    recordEvent(world, { type: "move", point: worldPoint(event, world) });
  }

  function onPointerEnd(event) {
    if (drag === null || event.pointerId !== drag.pointerId) return;
    finishDrag(getWorld() === drag.world);
  }

  function setActive(nextActive) {
    if (active === nextActive) return;
    active = nextActive;
    if (active) {
      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerup", onPointerEnd);
      canvas.addEventListener("pointercancel", onPointerEnd);
      return;
    }
    if (drag !== null) finishDrag(getWorld() === drag.world);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerEnd);
    canvas.removeEventListener("pointercancel", onPointerEnd);
  }

  return { setActive };
}

function polygonContains(points, point) {
  let side = 0;
  for (let index = 0; index < points.length; index += 1) {
    const from = points[index];
    const to = points[(index + 1) % points.length];
    const cross = (to.x - from.x) * (point.y - from.y) - (to.y - from.y) * (point.x - from.x);
    if (cross === 0) continue;
    const currentSide = cross > 0 ? 1 : -1;
    if (side === 0) side = currentSide;
    else if (side !== currentSide) return false;
  }
  return true;
}

function outlineCenter(outline) {
  if (outline.kind === "circle") return outline.center;
  let x = 0;
  let y = 0;
  for (const vertex of outline.points) {
    x += vertex.x;
    y += vertex.y;
  }
  return { x: x / outline.points.length, y: y / outline.points.length };
}
