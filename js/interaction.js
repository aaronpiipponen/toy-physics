// Pointer drag helpers and the canvas pointer drag.

import { bodyOutline } from "./bodies.js";
import { recordEvent } from "./events.js";
import { distance } from "./vec2.js";

/** Return the greatest distance in pixels from a pointer to a particle that still grabs it. */
export const GRAB_RADIUS = 24;

/** Return true when point lies inside a circle outline or a convex polygon outline. Throws on an outline kind it does not know. */
export function outlineContains(outline, point) {
  if (outline.kind === "circle") {
    return distance(outline.center, point) <= outline.radius;
  }
  if (outline.kind === "polygon") {
    let sign = 0;
    for (let index = 0; index < outline.points.length; index += 1) {
      const a = outline.points[index];
      const b = outline.points[(index + 1) % outline.points.length];
      const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
      if (cross !== 0) {
        const edgeSign = cross > 0 ? 1 : -1;
        if (sign === 0) sign = edgeSign;
        else if (edgeSign !== sign) return false;
      }
    }
    return true;
  }
  throw new Error(`no containment test for outline kind ${outline.kind}`);
}

/** Return the centre of an outline in world coordinates. */
function outlineCenter(outline) {
  if (outline.kind === "circle") return outline.center;
  const total = outline.points.reduce(
    (sum, point) => ({ x: sum.x + point.x, y: sum.y + point.y }),
    { x: 0, y: 0 },
  );
  return { x: total.x / outline.points.length, y: total.y / outline.points.length };
}

/**
 * Return the nearest grabbable target for a point in world coordinates. The nearest unpinned
 * particle within GRAB_RADIUS pixels wins. Otherwise the nearest body whose outline contains
 * the point wins, with distance measured to the outline centre. Returns null when neither matches.
 */
export function nearestGrabbable(world, point) {
  let nearestParticle = null;
  let nearestParticleDistance = GRAB_RADIUS;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const particleDistance = distance(particle.position, point);
    if (particleDistance <= nearestParticleDistance) {
      nearestParticle = particle;
      nearestParticleDistance = particleDistance;
    }
  }
  if (nearestParticle !== null) return nearestParticle;
  let nearestBody = null;
  let nearestBodyDistance = Infinity;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    if (!outlineContains(outline, point)) continue;
    const bodyDistance = distance(outlineCenter(outline), point);
    if (bodyDistance < nearestBodyDistance) {
      nearestBody = body;
      nearestBodyDistance = bodyDistance;
    }
  }
  return nearestBody;
}

/**
 * Register pointer handlers on the canvas and return the drag controller. Handlers run only
 * while enabled is true, and each one records a grab, move or release event on the world that
 * getWorld returns. Call setEnabled(false) mid-drag to record a release.
 */
export function createPointerDrag(canvas, getWorld) {
  let enabled = false;
  let held = false;

  function pointerPoint(event) {
    const box = canvas.getBoundingClientRect();
    const scaleX = box.width === 0 ? 1 : canvas.width / box.width;
    const scaleY = box.height === 0 ? 1 : canvas.height / box.height;
    return {
      x: (event.clientX - box.left) * scaleX,
      y: (event.clientY - box.top) * scaleY,
    };
  }

  function release(world) {
    if (!held) return;
    held = false;
    recordEvent(world, { type: "release" });
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (!enabled) return;
    const world = getWorld();
    const point = pointerPoint(event);
    const target = nearestGrabbable(world, point);
    if (target === null) return;
    held = true;
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    recordEvent(world, { type: "grab", targetId: target.id, point });
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!enabled || !held) return;
    recordEvent(getWorld(), { type: "move", point: pointerPoint(event) });
  });
  canvas.addEventListener("pointerup", () => {
    if (!enabled) return;
    release(getWorld());
  });
  canvas.addEventListener("pointercancel", () => {
    if (!enabled) return;
    release(getWorld());
  });

  return {
    /** Enable or disable the drag. Disabling mid-drag records a release on the current world. */
    setEnabled(nextEnabled) {
      if (!nextEnabled) release(getWorld());
      enabled = nextEnabled;
    },
  };
}
