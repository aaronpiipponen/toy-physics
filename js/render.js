// Canvas drawing of the world state.
import { bodyOutline, MATERIALS } from "./bodies.js";
import { trailFor } from "./trails.js";

/** Display colors for the drawn kinds: pinned particles, free particles and constraints. */
export const KIND_COLORS = {
  pinnedParticle: "#ffb454",
  freeParticle: "#6fd3c7",
  constraint: "#c58be8",
};

const HIGHLIGHT_COLOR = "#ff5d73";

/**
 * Draw the floor, cloth constraints, particles, falling circles and the grabbed-target mark in
 * world coordinates through the camera. `viewport` carries `width` and `height` in CSS pixels and
 * the device pixel ratio `dpr`. `display` carries boolean `trails` and `collisionShapes` flags and
 * a null or world-space `{ x, y }` `keyboardPoint`. The backing store is cleared in device pixels
 * and every element is drawn at the camera's zoom and offset scaled by `dpr`, so the view renders at
 * CSS pixel scale. Drawing order is the floor, constraints, trails when enabled, particles, bodies,
 * collision shapes when enabled, the grab mark and the keyboard cursor when present.
 */
export function drawWorld(ctx, world, viewport, camera, display) {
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
  if (display.trails) drawTrails(ctx, world);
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
  if (display.collisionShapes) drawCollisionShapes(ctx, world);
  drawGrabMark(ctx, world);
  if (display.keyboardPoint !== null) drawKeyboardPoint(ctx, display.keyboardPoint);
}

function traceOutline(ctx, outline, ringOffset = 0) {
  ctx.beginPath();
  if (outline.kind === "circle") {
    ctx.arc(outline.center.x, outline.center.y, outline.radius + ringOffset, 0, Math.PI * 2);
    return;
  }
  if (outline.kind === "polygon") {
    const [first, ...rest] = outline.points;
    ctx.moveTo(first.x, first.y);
    for (const point of rest) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    return;
  }
  throw new Error(`no outline kind ${outline.kind}`);
}

function drawTrails(ctx, world) {
  ctx.lineWidth = 1;
  for (const particle of world.particles) {
    const trail = trailFor(particle);
    if (trail.length < 2) continue;
    ctx.strokeStyle = particle.pinned ? KIND_COLORS.pinnedParticle : KIND_COLORS.freeParticle;
    strokeTrail(ctx, trail);
  }
  for (const body of world.bodies) {
    const trail = trailFor(body);
    if (trail.length < 2) continue;
    ctx.strokeStyle = MATERIALS[body.material].color;
    strokeTrail(ctx, trail);
  }
}

function strokeTrail(ctx, trail) {
  ctx.beginPath();
  ctx.moveTo(trail[0].x, trail[0].y);
  for (let index = 1; index < trail.length; index += 1) {
    ctx.lineTo(trail[index].x, trail[index].y);
  }
  ctx.stroke();
}

function drawCollisionShapes(ctx, world) {
  ctx.strokeStyle = HIGHLIGHT_COLOR;
  ctx.lineWidth = 1;
  for (const body of world.bodies) {
    traceOutline(ctx, bodyOutline(body));
    ctx.stroke();
  }
}

function drawKeyboardPoint(ctx, point) {
  ctx.strokeStyle = HIGHLIGHT_COLOR;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(point.x - 8, point.y);
  ctx.lineTo(point.x + 8, point.y);
  ctx.moveTo(point.x, point.y - 8);
  ctx.lineTo(point.x, point.y + 8);
  ctx.stroke();
}

function drawGrabMark(ctx, world) {
  if (world.grab === null) return;
  const target = world.grab.target;
  ctx.strokeStyle = HIGHLIGHT_COLOR;
  ctx.lineWidth = 2;
  if (world.particles.includes(target)) {
    ctx.beginPath();
    ctx.arc(target.position.x, target.position.y, 7, 0, Math.PI * 2);
  } else {
    traceOutline(ctx, bodyOutline(target), 4);
  }
  ctx.stroke();
}
