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

/** Draw the floor, constraints, particles and bodies, plus a ring on the grabbed target when one is set. */
export function drawWorld(ctx, world, width, height) {
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = "#a3a4b8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, height - 1);
  ctx.lineTo(width, height - 1);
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
    if (outline.kind === "circle") {
      ctx.arc(outline.center.x, outline.center.y, outline.radius, 0, Math.PI * 2);
    } else {
      ctx.moveTo(outline.points[0].x, outline.points[0].y);
      for (let index = 1; index < outline.points.length; index += 1) {
        ctx.lineTo(outline.points[index].x, outline.points[index].y);
      }
      ctx.closePath();
    }
    ctx.fill();
  }
  if (world.grab) {
    const target = world.grab.target;
    ctx.strokeStyle = GRAB_MARK_COLOR;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if ("velocity" in target) {
      const outline = bodyOutline(target);
      if (outline.kind === "circle") {
        ctx.arc(outline.center.x, outline.center.y, outline.radius + 4, 0, Math.PI * 2);
      } else {
        ctx.moveTo(outline.points[0].x, outline.points[0].y);
        for (let index = 1; index < outline.points.length; index += 1) {
          ctx.lineTo(outline.points[index].x, outline.points[index].y);
        }
        ctx.closePath();
      }
    } else {
      ctx.arc(target.position.x, target.position.y, (target.pinned ? 3 : 2) + 4, 0, Math.PI * 2);
    }
    ctx.stroke();
  }
}
