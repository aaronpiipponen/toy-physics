// Canvas drawing of the world state.
import { bodyOutline, MATERIALS } from "./bodies.js";

/** Display colors for the drawn kinds: pinned particles, free particles and constraints. */
export const KIND_COLORS = {
  pinnedParticle: "#ffb454",
  freeParticle: "#6fd3c7",
  constraint: "#c58be8",
};

const GRAB_MARK_COLOR = "#ff5d73";

/**
 * Draw the floor, cloth constraints, particles, falling circles and the grabbed-target mark in
 * world coordinates through the camera. `viewport` carries `width` and `height` in CSS pixels and
 * the device pixel ratio `dpr`. The backing store is cleared in device pixels and every element is
 * drawn at the camera's zoom and offset scaled by `dpr`, so the view renders at CSS pixel scale.
 */
export function drawWorld(ctx, world, viewport, camera) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const scale = viewport.dpr * camera.zoom;
  ctx.setTransform(scale, 0, 0, scale, -camera.x * scale, -camera.y * scale);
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
    ctx.beginPath();
    ctx.arc(outline.center.x, outline.center.y, outline.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  drawGrabMark(ctx, world);
}

function drawGrabMark(ctx, world) {
  if (world.grab === null) return;
  const target = world.grab.target;
  ctx.strokeStyle = GRAB_MARK_COLOR;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (world.particles.includes(target)) {
    ctx.arc(target.position.x, target.position.y, 7, 0, Math.PI * 2);
  } else {
    const outline = bodyOutline(target);
    ctx.arc(outline.center.x, outline.center.y, outline.radius + 4, 0, Math.PI * 2);
  }
  ctx.stroke();
}
