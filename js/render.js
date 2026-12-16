// Canvas drawing of the world state.
import { bodyOutline } from "./bodies.js";

/** Distinct colors for pinned particles, free particles and constraints. */
export const KIND_COLORS = { pinnedParticle: "#ffd166", freeParticle: "#6ee7a0", constraint: "#a3a4b8" };

/** Draw the floor, constraints, particles and bodies under the camera transform, and mark the grabbed target. */
export function drawWorld(ctx, world, width, height, camera) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.transform(camera.scale, 0, 0, camera.scale, camera.x, camera.y);
  ctx.strokeStyle = "#4a4c6b";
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
  for (const pinned of [true, false]) {
    ctx.fillStyle = pinned ? KIND_COLORS.pinnedParticle : KIND_COLORS.freeParticle;
    for (const particle of world.particles) {
      if (particle.pinned !== pinned) continue;
      ctx.beginPath();
      ctx.arc(particle.position.x, particle.position.y, pinned ? 3 : 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#ececf2";
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    ctx.beginPath();
    ctx.arc(outline.center.x, outline.center.y, outline.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  if (world.grab) {
    ctx.strokeStyle = "#ff8a7a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (world.particles.includes(world.grab.target)) {
      ctx.arc(world.grab.target.position.x, world.grab.target.position.y, 10, 0, Math.PI * 2);
    } else {
      const outline = bodyOutline(world.grab.target);
      ctx.arc(outline.center.x, outline.center.y, outline.radius + 6, 0, Math.PI * 2);
    }
    ctx.stroke();
  }
  ctx.restore();
}
