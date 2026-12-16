// Pointer hit testing, the canvas pointer handlers and the camera transform.
import { distance } from "./vec2.js";
import { recordEvent } from "./events.js";
import { bodyOutline } from "./bodies.js";

/** Return whether the point lies inside the circle or convex polygon outline. */
export function outlineContains(outline, point) {
  if (outline.kind === "circle") {
    return distance(point, outline.center) <= outline.radius;
  }
  if (outline.kind === "polygon") {
    let sign = 0;
    const points = outline.points;
    for (let index = 0; index < points.length; index += 1) {
      const a = points[index];
      const b = points[(index + 1) % points.length];
      const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
      if (cross !== 0) {
        if (sign === 0) sign = Math.sign(cross);
        else if (Math.sign(cross) !== sign) return false;
      }
    }
    return true;
  }
  return false;
}

/** Return the nearest unpinned particle within 24 pixels, else the nearest containing body, else null. */
export function nearestGrabbable(world, point) {
  let bestParticle = null;
  let bestParticleDistance = Infinity;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const d = distance(particle.position, point);
    if (d <= 24 && (d < bestParticleDistance || (d === bestParticleDistance && particle.id < bestParticle.id))) {
      bestParticle = particle;
      bestParticleDistance = d;
    }
  }
  if (bestParticle) return bestParticle;
  let bestBody = null;
  let bestBodyDistance = Infinity;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    if (!outlineContains(outline, point)) continue;
    const d = outline.kind === "circle" ? distance(outline.center, point) : distance(body.position, point);
    if (d < bestBodyDistance || (d === bestBodyDistance && body.id < bestBody.id)) {
      bestBody = body;
      bestBodyDistance = d;
    }
  }
  return bestBody;
}

/** Return the nearest particle of any pinned state within 24 pixels, else the nearest containing body, else null. */
export function nearestErasable(world, point) {
  let bestParticle = null;
  let bestParticleDistance = Infinity;
  for (const particle of world.particles) {
    const d = distance(particle.position, point);
    if (d <= 24 && (d < bestParticleDistance || (d === bestParticleDistance && particle.id < bestParticle.id))) {
      bestParticle = particle;
      bestParticleDistance = d;
    }
  }
  if (bestParticle) return bestParticle;
  let bestBody = null;
  let bestBodyDistance = Infinity;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    if (!outlineContains(outline, point)) continue;
    const d = outline.kind === "circle" ? distance(outline.center, point) : distance(body.position, point);
    if (d < bestBodyDistance || (d === bestBodyDistance && body.id < bestBody.id)) {
      bestBody = body;
      bestBodyDistance = d;
    }
  }
  return bestBody;
}

/** Create a camera with scale 1 and zero screen offsets. */
export function createCamera() {
  return { scale: 1, x: 0, y: 0 };
}

/** Convert a screen point to world coordinates through the camera. */
export function screenToWorld(camera, point) {
  return { x: (point.x - camera.x) / camera.scale, y: (point.y - camera.y) / camera.scale };
}

/** Shift the camera screen offsets by dx and dy in CSS pixels. */
export function panCamera(camera, dx, dy) {
  camera.x += dx;
  camera.y += dy;
}

/** Scale the camera by factor, clamped to [0.25, 4], keeping the world point under center fixed. */
export function zoomCamera(camera, factor, center) {
  const next = Math.min(4, Math.max(0.25, camera.scale * factor));
  const ratio = next / camera.scale;
  camera.x = center.x - (center.x - camera.x) * ratio;
  camera.y = center.y - (center.y - camera.y) * ratio;
  camera.scale = next;
}

/** Create canvas pointer handlers that act through recorded events for the selected tool. */
export function createPointerTools(canvas, getWorld, getCamera) {
  let tool = "drag";
  let dragging = false;
  let draggingPointerId = null;
  function pointerPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return screenToWorld(getCamera(), { x: event.clientX - rect.left, y: event.clientY - rect.top });
  }
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    draggingPointerId = null;
    recordEvent(getWorld(), { type: "release" });
  }
  function dispatch(point, pointerId) {
    if (tool === "drag") {
      if (dragging) {
        endDrag();
        return;
      }
      const target = nearestGrabbable(getWorld(), point);
      if (!target) return;
      dragging = true;
      draggingPointerId = pointerId;
      if (pointerId !== undefined) canvas.setPointerCapture?.(pointerId);
      recordEvent(getWorld(), { type: "grab", targetId: target.id, point });
    } else if (tool === "body") {
      recordEvent(getWorld(), { type: "addBody", point, radius: 18 });
    } else if (tool === "cloth") {
      recordEvent(getWorld(), { type: "addCloth", point });
    } else if (tool === "erase") {
      const target = nearestErasable(getWorld(), point);
      if (!target) return;
      recordEvent(getWorld(), { type: "erase", targetId: target.id });
    }
  }
  canvas.addEventListener("pointerdown", (event) => {
    if (dragging) return;
    dispatch(pointerPoint(event), event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== draggingPointerId) return;
    recordEvent(getWorld(), { type: "move", point: pointerPoint(event) });
  });
  canvas.addEventListener("pointerup", (event) => {
    if (event.pointerId !== draggingPointerId) return;
    endDrag();
  });
  canvas.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== draggingPointerId) return;
    endDrag();
  });
  return {
    /** Clear a drag without recording an event. */
    cancelDrag() {
      if (!dragging) return;
      dragging = false;
      draggingPointerId = null;
    },
    setTool(nextTool) {
      tool = nextTool;
      if (tool !== "drag") endDrag();
    },
    /** Apply the selected tool at a world point through a recorded event. */
    activate(point) {
      dispatch(point, undefined);
    },
  };
}
