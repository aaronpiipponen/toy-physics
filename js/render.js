// Canvas drawing of the world state.
import { bodyOutline, MATERIALS } from "./bodies.js";

/** Colors for the pinned particle, free particle and constraint kinds, each distinct from every material color and the page background. */
export const KIND_COLORS = {
  constraint: "#7ccf9a",
  freeParticle: "#5bb8e8",
  pinnedParticle: "#f0a54b",
};

const GRAB_MARK_COLOR = "#a98ae0";

/** Color of the trail lines drawn for recent particle and body positions. */
export const TRAIL_COLOR = "#8c90b8";

/** Color of the collision-shape outlines drawn for each body. */
export const COLLISION_SHAPE_COLOR = "#ff4d6d";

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
  throw new Error(`no draw path for outline kind ${outline.kind}`);
}

function markGrabbedTarget(ctx, world) {
  if (world.grab === null) return;
  const target = world.grab.target;
  ctx.strokeStyle = GRAB_MARK_COLOR;
  ctx.lineWidth = 2;
  if ("velocity" in target) {
    const outline = bodyOutline(target);
    if (outline.kind === "circle") {
      ctx.beginPath();
      ctx.arc(outline.center.x, outline.center.y, outline.radius + 4, 0, Math.PI * 2);
    } else {
      traceOutline(ctx, outline);
    }
  } else {
    ctx.beginPath();
    ctx.arc(target.position.x, target.position.y, 8, 0, Math.PI * 2);
  }
  ctx.stroke();
}

/** Draw the floor, every constraint, every particle, every body and the grabbed-target mark under the camera view. The caller clears the canvas. */
export function drawWorld(ctx, world, width, height, camera) {
  ctx.save();
  ctx.translate(camera.offsetX, camera.offsetY);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.fillStyle = "#3a3c5a";
  ctx.fillRect(0, world.height, width, height - world.height);
  ctx.strokeStyle = "#a3a4b8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, world.height);
  ctx.lineTo(width, world.height);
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
  markGrabbedTarget(ctx, world);
  ctx.restore();
}

/** Draw every trail with at least two positions as one stroked path under the camera view. The caller clears the canvas. */
export function drawTrails(ctx, trails, camera) {
  ctx.save();
  ctx.translate(camera.offsetX, camera.offsetY);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.strokeStyle = TRAIL_COLOR;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const positions of trails.values()) {
    if (positions.length < 2) continue;
    ctx.moveTo(positions[0].x, positions[0].y);
    for (let index = 1; index < positions.length; index += 1) {
      ctx.lineTo(positions[index].x, positions[index].y);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/** Draw each body's collision outline stroke under the camera view. The caller clears the canvas. */
export function drawCollisionShapes(ctx, world, camera) {
  ctx.save();
  ctx.translate(camera.offsetX, camera.offsetY);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.strokeStyle = COLLISION_SHAPE_COLOR;
  ctx.lineWidth = 2;
  for (const body of world.bodies) {
    traceOutline(ctx, bodyOutline(body));
    ctx.stroke();
  }
  ctx.restore();
}
