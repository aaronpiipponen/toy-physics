// Canvas drawing of the world state.
import { MATERIALS, bodyOutline } from "./bodies.js";

/** Draw the floor, cloth constraints, particles and rigid bodies. */
export function drawWorld(ctx, world, width, height) {
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = "#a3a4b8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, world.height);
  ctx.lineTo(width, world.height);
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
    ctx.beginPath();
    ctx.fillStyle = MATERIALS[body.material].color;
    if (body.kind === "polygon") {
      const outline = bodyOutline(body);
      ctx.moveTo(outline[0].x, outline[0].y);
      for (let index = 1; index < outline.length; index += 1) {
        ctx.lineTo(outline[index].x, outline[index].y);
      }
      ctx.closePath();
    } else {
      ctx.arc(body.position.x, body.position.y, body.radius, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}
