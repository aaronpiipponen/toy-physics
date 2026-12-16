// Canvas drawing of the world state.
import { bodyOutline, MATERIALS } from "./bodies.js";

/** Distinct colors for pinned particles, free particles and constraints. */
export const KIND_COLORS = { pinnedParticle: "#ffd166", freeParticle: "#6ee7a0", constraint: "#a3a4b8" };

/** Create an empty trail store keyed by particle and body id. */
export function createTrails() {
  return { byId: new Map() };
}

/** Append a copy of every particle and body position to the trail store, retaining at most 48 points per id. */
export function recordTrails(trails, world) {
  const live = new Set();
  for (const item of [...world.particles, ...world.bodies]) {
    live.add(item.id);
    let points = trails.byId.get(item.id);
    if (!points) {
      points = [];
      trails.byId.set(item.id, points);
    }
    points.push({ x: item.position.x, y: item.position.y });
    while (points.length > 48) points.shift();
  }
  for (const id of [...trails.byId.keys()]) {
    if (!live.has(id)) trails.byId.delete(id);
  }
}

/** Draw the floor, constraints, trails, particles and bodies under the camera transform, stroke collision shapes when enabled, and mark the grabbed target. */
export function drawWorld(ctx, world, width, height, camera, view) {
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
  if (view.trailsOn) {
    ctx.strokeStyle = "#a98ae0";
    ctx.lineWidth = 2;
    for (const points of view.trails.byId.values()) {
      if (points.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let index = 1; index < points.length; index += 1) {
        ctx.lineTo(points[index].x, points[index].y);
      }
      ctx.stroke();
    }
  }
  for (const pinned of [true, false]) {
    ctx.fillStyle = pinned ? KIND_COLORS.pinnedParticle : KIND_COLORS.freeParticle;
    for (const particle of world.particles) {
      if (particle.pinned !== pinned) continue;
      ctx.beginPath();
      ctx.arc(particle.position.x, particle.position.y, pinned ? 3 : 2, 0, Math.PI * 2);
      ctx.fill();
    }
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
    if (view.shapesOn) {
      ctx.strokeStyle = "#ff8a7a";
      ctx.lineWidth = 2;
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
      ctx.stroke();
    }
  }
  if (world.grab) {
    ctx.strokeStyle = "#ff8a7a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (world.particles.includes(world.grab.target)) {
      ctx.arc(world.grab.target.position.x, world.grab.target.position.y, 10, 0, Math.PI * 2);
    } else {
      const outline = bodyOutline(world.grab.target);
      if (outline.kind === "circle") {
        ctx.arc(outline.center.x, outline.center.y, outline.radius + 6, 0, Math.PI * 2);
      } else {
        ctx.moveTo(outline.points[0].x, outline.points[0].y);
        for (let index = 1; index < outline.points.length; index += 1) {
          ctx.lineTo(outline.points[index].x, outline.points[index].y);
        }
        ctx.closePath();
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}
