// Canvas drawing of the world state, its cloth and its rigid bodies.
import { bodyOutline, MATERIALS } from "./bodies.js";

/** Draw the floor, cloth constraints, particles and rigid bodies. */
export function drawWorld(ctx, world, width, height) {
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = "#a3a4b8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, height - 1);
  ctx.lineTo(width, height - 1);
  ctx.stroke();
  ctx.strokeStyle = "#ececf2";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const constraint of world.constraints) {
    ctx.moveTo(constraint.a.position.x, constraint.a.position.y);
    ctx.lineTo(constraint.b.position.x, constraint.b.position.y);
  }
  ctx.stroke();
  ctx.fillStyle = "#a98ae0";
  for (const particle of world.particles) {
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
}
