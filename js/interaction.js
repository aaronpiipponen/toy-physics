// Pointer interaction: target lookup from world geometry and the pointer controller that records tool events.
import { bodyOutline } from "./bodies.js";
import { recordEvent } from "./events.js";
import { distance } from "./vec2.js";
import { screenToWorld } from "./camera.js";

/** The pointer radius in world units within which a press finds a particle. */
export const GRAB_RADIUS = 24;

/** The radius of the circle one Add body press creates. */
export const ADD_BODY_RADIUS = 18;

/** The column count of the cloth patch one Add cloth press creates. */
export const ADD_CLOTH_COLUMNS = 5;

/** The row count of the cloth patch one Add cloth press creates. */
export const ADD_CLOTH_ROWS = 4;

/** The particle spacing of the cloth patch one Add cloth press creates. */
export const ADD_CLOTH_SPACING = 28;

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

function findNearestParticle(world, point, includePinned) {
  let nearest = null;
  let nearestDistance = GRAB_RADIUS;
  for (const particle of world.particles) {
    if (!includePinned && particle.pinned) continue;
    const particleDistance = distance(particle.position, point);
    if (particleDistance <= nearestDistance) {
      nearestDistance = particleDistance;
      nearest = particle;
    }
  }
  return nearest;
}

function findNearestBody(world, point) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const body of world.bodies) {
    if (!outlineContains(bodyOutline(body), point)) continue;
    const bodyDistance = distance(body.position, point);
    if (bodyDistance < nearestDistance) {
      nearestDistance = bodyDistance;
      nearest = body;
    }
  }
  return nearest;
}

/**
 * Return the nearest unpinned particle within `GRAB_RADIUS` units of the point, else the nearest
 * body whose `bodyOutline` contains the point, else null.
 */
export function nearestGrabbable(world, point) {
  const particle = findNearestParticle(world, point, false);
  if (particle !== null) return particle;
  return findNearestBody(world, point);
}

/**
 * Return the nearest particle within `GRAB_RADIUS` units of the point whether pinned or free,
 * else the nearest body whose `bodyOutline` contains the point, else null.
 */
export function nearestEraseTarget(world, point) {
  const particle = findNearestParticle(world, point, true);
  if (particle !== null) return particle;
  return findNearestBody(world, point);
}

/**
 * Register pointer handlers on the canvas that record `grab`, `move`, `release`, `addBody`,
 * `addCloth` and `erase` events for the world returned by `getWorld`. A handler records nothing
 * while no tool is set; a drag records nothing while another drag pointer is active or when a
 * press misses a grabbable target, and erase records nothing when a press misses a target. The
 * handlers never write the world directly. Screen coordinates map through `camera`. Returns a
 * controller whose `setTool(toolId)` sets the active tool to "drag", "addBody", "addCloth",
 * "erase" or null.
 */
export function createPointerTools(canvas, getWorld, camera) {
  let tool = null;
  let dragPointerId = null;

  function toWorldPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return screenToWorld(camera, { x: event.clientX - rect.left, y: event.clientY - rect.top });
  }

  function onPointerDown(event) {
    if (tool === null || event.button !== 0) return;
    const world = getWorld();
    const point = toWorldPoint(event);
    if (tool === "drag") {
      if (dragPointerId !== null) return;
      const target = nearestGrabbable(world, point);
      if (target === null) return;
      recordEvent(world, { type: "grab", targetId: target.id, point });
      dragPointerId = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
      return;
    }
    if (tool === "addBody") {
      recordEvent(world, { type: "addBody", point, radius: ADD_BODY_RADIUS });
      return;
    }
    if (tool === "addCloth") {
      recordEvent(world, {
        type: "addCloth",
        origin: point,
        columns: ADD_CLOTH_COLUMNS,
        rows: ADD_CLOTH_ROWS,
        spacing: ADD_CLOTH_SPACING,
      });
      return;
    }
    if (tool === "erase") {
      const target = nearestEraseTarget(world, point);
      if (target === null) return;
      recordEvent(world, { type: "erase", targetId: target.id });
    }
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
    setTool(toolId) {
      tool = toolId;
    },
  };
}
