// Pointer drag interaction: outline containment, grabbable lookup and recorded pointer events.
import { bodyOutline } from "./bodies.js";
import { recordEvent } from "./events.js";

const PARTICLE_GRAB_RADIUS = 24;

/** Return true when the point lies inside the circle outline or on the convex polygon outline. Throws on any other outline kind. */
export function outlineContains(outline, point) {
  if (outline.kind === "circle") {
    const dx = point.x - outline.center.x;
    const dy = point.y - outline.center.y;
    return dx * dx + dy * dy <= outline.radius * outline.radius;
  }
  if (outline.kind === "polygon") {
    const points = outline.points;
    let sign = 0;
    for (let index = 0; index < points.length; index += 1) {
      const a = points[index];
      const b = points[(index + 1) % points.length];
      const cross = (point.x - a.x) * (b.y - a.y) - (point.y - a.y) * (b.x - a.x);
      if (cross === 0) continue;
      if (sign === 0) {
        sign = Math.sign(cross);
      } else if (Math.sign(cross) !== sign) {
        return false;
      }
    }
    return true;
  }
  throw new Error(`no containment test for outline kind ${outline.kind}`);
}

/** Return the nearest unpinned particle within 24 pixels of the point, else the containing body whose outline center is nearest, else null. */
export function nearestGrabbable(world, point) {
  let bestParticle = null;
  let bestDistance = Infinity;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const dx = particle.position.x - point.x;
    const dy = particle.position.y - point.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance <= PARTICLE_GRAB_RADIUS && distance < bestDistance) {
      bestParticle = particle;
      bestDistance = distance;
    }
  }
  if (bestParticle !== null) return bestParticle;
  let bestBody = null;
  let bestCenterDistance = Infinity;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    if (!outlineContains(outline, point)) continue;
    const center = outlineCenter(outline);
    const dx = center.x - point.x;
    const dy = center.y - point.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < bestCenterDistance) {
      bestBody = body;
      bestCenterDistance = distance;
    }
  }
  return bestBody;
}

function outlineCenter(outline) {
  if (outline.kind === "circle") return outline.center;
  if (outline.kind === "polygon") {
    let x = 0;
    let y = 0;
    for (const vertex of outline.points) {
      x += vertex.x;
      y += vertex.y;
    }
    return { x: x / outline.points.length, y: y / outline.points.length };
  }
  throw new Error(`no center for outline kind ${outline.kind}`);
}

/** Register pointer drag listeners on the canvas, recording grab, move and release events on the world returned by getWorld. */
export function createPointerDrag(canvas, getWorld) {
  let activePointerId = null;

  function toWorldPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (activePointerId !== null) return;
    const world = getWorld();
    const point = toWorldPoint(event);
    const target = nearestGrabbable(world, point);
    if (target === null) return;
    activePointerId = event.pointerId;
    canvas.setPointerCapture(event.pointerId);
    recordEvent(world, { type: "grab", targetId: target.id, point });
  });

  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== activePointerId) return;
    recordEvent(getWorld(), { type: "move", point: toWorldPoint(event) });
  });

  canvas.addEventListener("pointerup", (event) => {
    if (event.pointerId !== activePointerId) return;
    recordEvent(getWorld(), { type: "release" });
    activePointerId = null;
  });
}
