// Pointer hit testing and the canvas pointer tools that record drag, add and erase events.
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
  return nearestParticle(world, point, false) ?? nearestBody(world, point);
}

/**
 * Return the nearest particle within 24 pixels of the point, including pinned particles, else the
 * nearest body whose `bodyOutline` contains the point, else null. Bodies are ranked by the distance
 * from the point to the outline center.
 */
export function nearestErasable(world, point) {
  return nearestParticle(world, point, true) ?? nearestBody(world, point);
}

/**
 * Create the canvas pointer tools controller. `setTool(tool)` selects `null`, `"drag"`,
 * `"addBody"`, `"addCloth"` or `"erase"` and ends a drag in progress by recording its release when
 * `getWorld()` returns the dragged world. The controller attaches the pointer listeners once
 * and returns early from the handlers while the tool is null. A press maps the pointer through the
 * camera from `getCamera()` into world coordinates. One pointer at a time: while a drag is held, a
 * second press is ignored. `"drag"` records `grab`, `move` and `release`, `"erase"` records
 * `erase` with the nearest target's id, and `"addBody"` and `"addCloth"` record the event type with
 * the press point. A drag ends without recording a release when `getWorld()` returns a different
 * world than the one that recorded its grab. The handlers call only `recordEvent` for world
 * changes and read the current world through `getWorld()`.
 */
export function createPointerTools(canvas, getWorld, getCamera) {
  let tool = null;
  let drag = null;

  function worldPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const camera = getCamera();
    return {
      x: camera.x + (event.clientX - rect.left) / camera.zoom,
      y: camera.y + (event.clientY - rect.top) / camera.zoom,
    };
  }

  function endDrag(recordRelease) {
    const { pointerId } = drag;
    drag = null;
    if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    if (recordRelease) recordEvent(getWorld(), { type: "release" });
  }

  function onPointerDown(event) {
    if (tool === null || event.button !== 0 || drag !== null) return;
    const world = getWorld();
    const point = worldPoint(event);
    if (tool === "drag") {
      const target = nearestGrabbable(world, point);
      if (target === null) return;
      drag = { pointerId: event.pointerId, world };
      canvas.setPointerCapture(event.pointerId);
      recordEvent(world, { type: "grab", targetId: target.id, point });
      return;
    }
    if (tool === "erase") {
      const target = nearestErasable(world, point);
      if (target === null) return;
      recordEvent(world, { type: "erase", targetId: target.id });
      return;
    }
    recordEvent(world, { type: tool, point });
  }

  function onPointerMove(event) {
    if (tool === null || drag === null || event.pointerId !== drag.pointerId) return;
    const world = getWorld();
    if (world !== drag.world) {
      // A reset creates a fresh world with a null grab, so a held drag ends without recording an event.
      endDrag(false);
      return;
    }
    recordEvent(world, { type: "move", point: worldPoint(event) });
  }

  function onPointerEnd(event) {
    if (tool === null || drag === null || event.pointerId !== drag.pointerId) return;
    endDrag(getWorld() === drag.world);
  }

  function setTool(nextTool) {
    if (drag !== null) endDrag(getWorld() === drag.world);
    tool = nextTool;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerEnd);
  canvas.addEventListener("pointercancel", onPointerEnd);

  return { setTool };
}

function nearestParticle(world, point, includePinned) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const particle of world.particles) {
    if (!includePinned && particle.pinned) continue;
    const distance = Math.hypot(particle.position.x - point.x, particle.position.y - point.y);
    if (distance <= GRAB_RADIUS && distance < nearestDistance) {
      nearest = particle;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function nearestBody(world, point) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    if (!outlineContains(outline, point)) continue;
    const center = outlineCenter(outline);
    const distance = Math.hypot(center.x - point.x, center.y - point.y);
    if (distance < nearestDistance) {
      nearest = body;
      nearestDistance = distance;
    }
  }
  return nearest;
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
