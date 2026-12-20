// Canvas drawing of the world state.
import { bodyOutline, MATERIALS } from "./bodies.js";

/** The color the canvas fills behind the world, matching the page background. */
export const BACKGROUND_COLOR = "#232434";

/** The colors for the drawn kinds: constraints, pinned particles and free particles. Each differs from the background, from every material color and from the other kinds. */
export const KIND_COLORS = {
  constraint: "#f4d35e",
  pinnedParticle: "#ff5c8a",
  freeParticle: "#5cc8ff",
};

/** The color of the stroke that marks the grabbed target. */
export const GRABBED_MARK_COLOR = "#a98ae0";

/** Trace the path of a body outline, handling circle and polygon outlines. Throws on any other kind. */
function traceOutline(ctx, outline) {
  ctx.beginPath();
  if (outline.kind === "circle") {
    ctx.arc(outline.center.x, outline.center.y, outline.radius, 0, Math.PI * 2);
    return;
  }
  if (outline.kind === "polygon") {
    const points = outline.points;
    ctx.moveTo(points[0].x, points[0].y);
    for (let index = 1; index < points.length; index += 1) {
      ctx.lineTo(points[index].x, points[index].y);
    }
    ctx.closePath();
    return;
  }
  throw new Error(`unknown outline kind: ${outline.kind}`);
}

/** Stroke a mark around the grabbed target while a grab is active. */
function markGrabbed(ctx, world) {
  if (world.grab === null) return;
  const target = world.grab.target;
  ctx.strokeStyle = GRABBED_MARK_COLOR;
  ctx.lineWidth = 2;
  if (world.bodies.includes(target)) {
    traceOutline(ctx, bodyOutline(target));
  } else {
    ctx.beginPath();
    ctx.arc(target.position.x, target.position.y, 6, 0, Math.PI * 2);
  }
  ctx.stroke();
}

/**
 * Draw the background over the CSS pixel `width` and `height`, then the floor, cloth constraints,
 * particles, falling circles and grabbed-target mark under the camera transform. The background
 * fills the viewport in CSS pixels and the scene draws in world coordinates at `camera.zoom`.
 */
export function drawWorld(ctx, world, width, height, camera) {
  ctx.fillStyle = BACKGROUND_COLOR;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);
  ctx.strokeStyle = "#a3a4b8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, world.height - 1);
  ctx.lineTo(world.width, world.height - 1);
  ctx.stroke();
  ctx.strokeStyle = KIND_COLORS.constraint;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const constraint of world.constraints) {
    ctx.moveTo(constraint.a.position.x, constraint.a.position.y);
    ctx.lineTo(constraint.b.position.x, constraint.b.position.y);
  }
  ctx.stroke();
  for (const particle of world.particles) {
    ctx.fillStyle = particle.pinned ? KIND_COLORS.pinnedParticle : KIND_COLORS.freeParticle;
    ctx.beginPath();
    ctx.arc(particle.position.x, particle.position.y, particle.pinned ? 3 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    ctx.fillStyle = MATERIALS[body.material].color;
    traceOutline(ctx, outline);
    ctx.fill();
  }
  markGrabbed(ctx, world);
  ctx.restore();
}
