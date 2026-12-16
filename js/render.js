// Canvas drawing of the world state.
import { bodyOutline, MATERIALS } from "./bodies.js";

/** Return the draw color of each world kind, keyed by pinned particle, free particle and constraint. */
export const KIND_COLORS = {
  pinnedParticle: "#f2c14e",
  freeParticle: "#62b6cb",
  constraint: "#e07a5f",
};

/** Return the color of the ring that marks the grabbed target. */
export const GRAB_MARK_COLOR = "#ffffff";

/** Return the color of a trail path through recent positions. */
export const TRAIL_COLOR = "#b388ff";

/** Return the color of a stroked body outline. */
export const SHAPE_COLOR = "#06d6a0";

/** Trace an outline path on the context, grown by grow pixels for a circle outline. */
function traceOutline(ctx, outline, grow) {
  ctx.beginPath();
  if (outline.kind === "circle") {
    ctx.arc(outline.center.x, outline.center.y, outline.radius + grow, 0, Math.PI * 2);
  } else {
    ctx.moveTo(outline.points[0].x, outline.points[0].y);
    for (let index = 1; index < outline.points.length; index += 1) {
      ctx.lineTo(outline.points[index].x, outline.points[index].y);
    }
    ctx.closePath();
  }
}

/**
 * Draw the floor, constraints, particles and bodies, plus a ring on the grabbed target when one
 * is set. `width` and `height` are CSS pixels. The clear covers the backing store, and drawing
 * runs in world coordinates through a transform built from `camera` and `pixelRatio`.
 */
export function drawWorld(ctx, world, width, height, camera, pixelRatio, showTrails, showShapes, cursor) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width * pixelRatio, height * pixelRatio);
  ctx.setTransform(
    pixelRatio * camera.zoom,
    0,
    0,
    pixelRatio * camera.zoom,
    -camera.x * pixelRatio * camera.zoom,
    -camera.y * pixelRatio * camera.zoom,
  );
  ctx.strokeStyle = "#a3a4b8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(camera.x, world.height - 1);
  ctx.lineTo(camera.x + width / camera.zoom, world.height - 1);
  ctx.stroke();
  ctx.strokeStyle = KIND_COLORS.constraint;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const constraint of world.constraints) {
    ctx.moveTo(constraint.a.position.x, constraint.a.position.y);
    ctx.lineTo(constraint.b.position.x, constraint.b.position.y);
  }
  ctx.stroke();
  if (showTrails && world.trails) {
    ctx.strokeStyle = TRAIL_COLOR;
    ctx.lineWidth = 1;
    for (const trail of world.trails.values()) {
      if (trail.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      for (let index = 1; index < trail.length; index += 1) {
        ctx.lineTo(trail[index].x, trail[index].y);
      }
      ctx.stroke();
    }
  }
  for (const particle of world.particles) {
    ctx.fillStyle = particle.pinned ? KIND_COLORS.pinnedParticle : KIND_COLORS.freeParticle;
    ctx.beginPath();
    ctx.arc(particle.position.x, particle.position.y, particle.pinned ? 3 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    ctx.fillStyle = MATERIALS[body.material].color;
    traceOutline(ctx, outline, 0);
    ctx.fill();
  }
  if (showShapes) {
    ctx.strokeStyle = SHAPE_COLOR;
    ctx.lineWidth = 2;
    for (const body of world.bodies) {
      traceOutline(ctx, bodyOutline(body), 0);
      ctx.stroke();
    }
  }
  if (world.grab) {
    const target = world.grab.target;
    ctx.strokeStyle = GRAB_MARK_COLOR;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if ("velocity" in target) {
      traceOutline(ctx, bodyOutline(target), 4);
    } else {
      ctx.arc(target.position.x, target.position.y, (target.pinned ? 3 : 2) + 4, 0, Math.PI * 2);
    }
    ctx.stroke();
  }
  if (cursor !== null && cursor !== undefined) {
    ctx.strokeStyle = GRAB_MARK_COLOR;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cursor.x, cursor.y, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
}
