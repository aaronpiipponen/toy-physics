// Pointer interaction: outline containment, grabbable and erasable lookup, and recorded drag and tool pointer events.
import { bodyOutline } from "./bodies.js";
import { screenToWorld } from "./camera.js";
import { recordEvent } from "./events.js";

const PARTICLE_GRAB_RADIUS = 24;

/** Return true when the point lies inside the circle outline or inside or on the edge of the convex polygon outline. Throws on any other outline kind. */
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

/** Return the nearest unpinned particle within 24 world units of the point, else the containing body whose outline center is nearest, else null. */
export function nearestGrabbable(world, point) {
  const particle = nearestParticle(world, point, false);
  if (particle !== null) return particle;
  return nearestContainingBody(world, point);
}

/** Return the nearest particle, pinned or free, within 24 world units of the point, else the containing body whose outline center is nearest, else null. */
export function nearestErasable(world, point) {
  const particle = nearestParticle(world, point, true);
  if (particle !== null) return particle;
  return nearestContainingBody(world, point);
}

function nearestParticle(world, point, includePinned) {
  let bestParticle = null;
  let bestDistance = Infinity;
  for (const particle of world.particles) {
    if (particle.pinned && !includePinned) continue;
    const dx = particle.position.x - point.x;
    const dy = particle.position.y - point.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance <= PARTICLE_GRAB_RADIUS && distance < bestDistance) {
      bestParticle = particle;
      bestDistance = distance;
    }
  }
  return bestParticle;
}

function nearestContainingBody(world, point) {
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

/** Register pointer handlers for the active tool on the canvas, recording grab, move and release events for the drag tool and addBody, addCloth or erase events for the other tools through recordEvent, for mouse and touch pointers. */
export function createPointerDrag(canvas, getWorld, getCamera, getTool) {
  let activePointerId = null;

  function toWorldPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    const x = (event.clientX - rect.left) * (width / rect.width);
    const y = (event.clientY - rect.top) * (height / rect.height);
    return screenToWorld({ x, y }, getCamera(), width, height);
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (activePointerId !== null) return;
    const world = getWorld();
    const point = toWorldPoint(event);
    const tool = getTool();
    if (tool === "drag") {
      const target = nearestGrabbable(world, point);
      if (target === null) return;
      activePointerId = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
      recordEvent(world, { type: "grab", targetId: target.id, point });
      return;
    }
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
    throw new Error(`unknown tool ${tool}`);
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

  canvas.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== activePointerId) return;
    recordEvent(getWorld(), { type: "release" });
    activePointerId = null;
  });
}
