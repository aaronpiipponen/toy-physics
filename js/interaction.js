// Pointer hit testing and pointer drag input for the canvas.
import { bodyOutline } from "./bodies.js";
import { recordEvent } from "./events.js";
import { distance } from "./vec2.js";

const GRAB_RADIUS = 24;

/** Return true when point lies inside a circle outline's radius or inside a convex polygon outline's points. Throws on an unknown outline kind. */
export function outlineContains(outline, point) {
  if (outline.kind === "circle") return distance(outline.center, point) <= outline.radius;
  if (outline.kind === "polygon") {
    const points = outline.points;
    let winding = 0;
    for (let index = 0; index < points.length; index += 1) {
      const a = points[index];
      const b = points[(index + 1) % points.length];
      const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
      if (cross === 0) continue;
      const side = cross > 0 ? 1 : -1;
      if (winding === 0) winding = side;
      else if (side !== winding) return false;
    }
    return true;
  }
  throw new Error(`no outline containment for kind ${outline.kind}`);
}

/** Return the nearest unpinned particle within 24 pixels of point, else the nearest body whose outline contains point, else null. */
export function nearestGrabbable(world, point) {
  let nearestParticle = null;
  let nearestParticleDistance = Infinity;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const current = distance(particle.position, point);
    if (current <= GRAB_RADIUS && current < nearestParticleDistance) {
      nearestParticle = particle;
      nearestParticleDistance = current;
    }
  }
  if (nearestParticle !== null) return nearestParticle;
  let nearestBody = null;
  let nearestBodyDistance = Infinity;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    if (!outlineContains(outline, point)) continue;
    const current = distance(outlineCenter(outline), point);
    if (current < nearestBodyDistance) {
      nearestBody = body;
      nearestBodyDistance = current;
    }
  }
  return nearestBody;
}

function outlineCenter(outline) {
  if (outline.kind === "circle") return outline.center;
  let x = 0;
  let y = 0;
  for (const point of outline.points) {
    x += point.x;
    y += point.y;
  }
  return { x: x / outline.points.length, y: y / outline.points.length };
}

/**
 * Attach pointer drag handlers to the canvas and return a controller whose setActive(active)
 * enables starting a drag on a pointer press. While a drag runs, pointer handlers call recordEvent
 * with grab, move or release on the world returned by getWorld(). The handlers never write the
 * world directly.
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

  function onPointerDown(event) {
    if (!active || drag !== null) return;
    const world = getWorld();
    const point = worldPoint(event, world);
    const target = nearestGrabbable(world, point);
    if (target === null) return;
    recordEvent(world, { type: "grab", targetId: target.id, point });
    drag = { pointerId: event.pointerId, world };
    if (typeof canvas.setPointerCapture === "function") canvas.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (drag === null || drag.pointerId !== event.pointerId) return;
    const world = getWorld();
    if (world !== drag.world) return;
    recordEvent(world, { type: "move", point: worldPoint(event, world) });
  }

  function onPointerUp(event) {
    if (drag === null || drag.pointerId !== event.pointerId) return;
    const current = drag;
    drag = null;
    if (typeof canvas.releasePointerCapture === "function") {
      canvas.releasePointerCapture(event.pointerId);
    }
    const world = getWorld();
    if (world !== current.world) return;
    recordEvent(world, { type: "release" });
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);

  return {
    /** Enable or disable starting a drag on a pointer press. */
    setActive(nextActive) {
      active = Boolean(nextActive);
    },
  };
}
