// Canvas drawing of the world state.
import { bodyOutline, MATERIALS } from "./bodies.js";

/** Display colors for pinned particles, free particles and constraints. */
export const KIND_COLORS = {
  pinnedParticle: "#ff9d5c",
  freeParticle: "#5ce1c2",
  constraint: "#7fb7ff",
};

function traceOutline(ctx, outline) {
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
  throw new Error(`no outline kind ${outline.kind}`);
}

/** Draw the floor, distance constraints, particles, bodies and the grabbed target mark through the camera. */
export function drawWorld(ctx, world, width, height, camera) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.center.x, -camera.center.y);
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
    traceOutline(ctx, outline);
    ctx.fill();
  }
  if (world.grab !== null) {
    const target = world.grab.target;
    ctx.strokeStyle = "#ff4d6d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    if ("velocity" in target) {
      const outline = bodyOutline(target);
      if (outline.kind === "circle") {
        ctx.arc(outline.center.x, outline.center.y, outline.radius + 4, 0, Math.PI * 2);
      } else {
        traceOutline(ctx, outline);
      }
    } else {
      ctx.arc(target.position.x, target.position.y, 6, 0, Math.PI * 2);
    }
    ctx.stroke();
  }
  ctx.restore();
}
