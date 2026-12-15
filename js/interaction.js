// Pointer drag hit testing and the canvas pointer handlers.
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
    const d = distance(outline.center, point);
    if (d < bestBodyDistance || (d === bestBodyDistance && body.id < bestBody.id)) {
      bestBody = body;
      bestBodyDistance = d;
    }
  }
  return bestBody;
}

/** Create canvas pointer handlers that pull the grabbed target through recorded events. */
export function createPointerDrag(canvas, getWorld) {
  let enabled = true;
  let dragging = false;
  function pointerPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  canvas.addEventListener("pointerdown", (event) => {
    if (!enabled || dragging) return;
    const point = pointerPoint(event);
    const target = nearestGrabbable(getWorld(), point);
    if (!target) return;
    dragging = true;
    canvas.setPointerCapture?.(event.pointerId);
    recordEvent(getWorld(), { type: "grab", targetId: target.id, point });
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!enabled || !dragging) return;
    recordEvent(getWorld(), { type: "move", point: pointerPoint(event) });
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    recordEvent(getWorld(), { type: "release" });
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  return {
    setEnabled(nextEnabled) {
      enabled = nextEnabled;
      if (!enabled && dragging) {
        dragging = false;
        recordEvent(getWorld(), { type: "release" });
      }
    },
  };
}
