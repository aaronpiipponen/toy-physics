// Pointer hit testing and pointer tool input for the canvas.
import { bodyOutline } from "./bodies.js";
import { screenToWorld } from "./camera.js";
import { recordEvent } from "./events.js";
import { distance } from "./vec2.js";

const GRAB_RADIUS = 24;
const TOOL_VALUES = new Set([null, "drag", "addBody", "addCloth", "erase"]);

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

/** Return the nearest unpinned particle within 24 world units of point, else the nearest body whose outline contains point, else null. */
export function nearestGrabbable(world, point) {
  return nearestParticle(world, point, false) ?? nearestBody(world, point);
}

/** Return the nearest particle within 24 world units of point including pinned particles, else the nearest body whose outline contains point, else null. */
export function nearestErasable(world, point) {
  return nearestParticle(world, point, true) ?? nearestBody(world, point);
}

function nearestParticle(world, point, includePinned) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const particle of world.particles) {
    if (!includePinned && particle.pinned) continue;
    const current = distance(particle.position, point);
    if (current <= GRAB_RADIUS && current < nearestDistance) {
      nearest = particle;
      nearestDistance = current;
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
    const current = distance(outlineCenter(outline), point);
    if (current < nearestDistance) {
      nearest = body;
      nearestDistance = current;
    }
  }
  return nearest;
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
 * Record an `addBody`, `addCloth` or `erase` event for a point tool at a world point. Does nothing
 * when `erase` has no target at the point. Throws `unknown point tool: <tool>` for any other tool.
 */
export function applyPointTool(world, point, tool) {
  if (tool === "addBody") {
    recordEvent(world, { type: "addBody", point });
    return;
  }
  if (tool === "addCloth") {
    recordEvent(world, { type: "addCloth", point });
    return;
  }
  if (tool === "erase") {
    const target = nearestErasable(world, point);
    if (target === null) return;
    recordEvent(world, { type: "erase", targetId: target.id });
    return;
  }
  throw new Error(`unknown point tool: ${tool}`);
}

/**
 * Record a `release` event when a grab is active, otherwise record a `grab` event on the nearest
 * grabbable target at the point. Does nothing when no target is grabbable there.
 */
export function toggleGrabAt(world, point) {
  if (world.grab !== null) {
    recordEvent(world, { type: "release" });
    return;
  }
  const target = nearestGrabbable(world, point);
  if (target === null) return;
  recordEvent(world, { type: "grab", targetId: target.id, point });
}

/**
 * Attach pointer tool handlers to the canvas and return a controller whose setTool(tool) chooses
 * the tool for the next pointer press; null, "drag", "addBody", "addCloth" and "erase" are valid,
 * and any other tool throws. Pointer presses map CSS viewport pixels through the camera to world
 * points and call recordEvent on the world returned by getWorld(). The handlers never write the
 * world directly.
 */
export function createPointerTools(canvas, getWorld, getCamera, getViewport) {
  let tool = null;
  let drag = null;

  function worldPoint(event) {
    const world = getWorld();
    const viewport = getViewport();
    const rect = canvas.getBoundingClientRect();
    const screen = {
      x: (event.clientX - rect.left) * (viewport.width / rect.width),
      y: (event.clientY - rect.top) * (viewport.height / rect.height),
    };
    return { world, point: screenToWorld(getCamera(), screen) };
  }

  function onPointerDown(event) {
    if (tool === null) return;
    const { world, point } = worldPoint(event);
    if (tool === "drag") {
      if (drag !== null) return;
      const target = nearestGrabbable(world, point);
      if (target === null) return;
      recordEvent(world, { type: "grab", targetId: target.id, point });
      drag = { pointerId: event.pointerId, world };
      if (typeof canvas.setPointerCapture === "function") canvas.setPointerCapture(event.pointerId);
      return;
    }
    applyPointTool(world, point, tool);
  }

  function onPointerMove(event) {
    if (drag === null || drag.pointerId !== event.pointerId) return;
    const world = getWorld();
    if (world !== drag.world) return;
    recordEvent(world, { type: "move", point: worldPoint(event).point });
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
    /** Choose the tool for the next pointer press. Throws on an unknown tool. */
    setTool(nextTool) {
      if (!TOOL_VALUES.has(nextTool)) throw new Error(`unknown tool: ${nextTool}`);
      tool = nextTool;
    },
  };
}
