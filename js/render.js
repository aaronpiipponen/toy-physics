// Canvas drawing of the world state.
import { bodyOutline, MATERIALS } from "./bodies.js";

/** Draw the floor band and floor line, cloth constraints, particles and bodies. */
export function drawWorld(ctx, world, width, height) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#3a3c5a";
  ctx.fillRect(0, world.height, width, height - world.height);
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
    const outline = bodyOutline(body);
    ctx.fillStyle = MATERIALS[body.material].color;
    ctx.beginPath();
    ctx.arc(outline.center.x, outline.center.y, outline.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
