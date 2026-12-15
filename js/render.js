// Canvas drawing of the world state: background, trails, constraints, particles by kind and bodies by material.
import { bodyOutline, MATERIALS } from "./bodies.js";

/** Canvas background color, distinct from every kind and material color. */
export const BACKGROUND_COLOR = "#1b1e2e";

/** Stroke color for distance constraints, distinct from the background and every fill color. */
export const CONSTRAINT_COLOR = "#8f97b8";

/** Fill color per particle kind; the generic particle kind uses the particle entry. */
export const KIND_COLORS = {
  cloth: "#b388ff",
  soft: "#ffb347",
  rope: "#4dd0e1",
  particle: "#7ee08a",
};

/** Distinct color for each material, from the materials table in bodies.js. */
export const MATERIAL_COLORS = Object.fromEntries(Object.entries(MATERIALS).map(([name, m]) => [name, m.color]));

/** Debug-shape stroke color, distinct from the background and every fill color. */
export const DEBUG_COLOR = "#ffffff";

/**
 * Draw the world in CSS pixels: background, optional trails and debug shapes, constraints, particles and bodies through bodyOutline. options may carry camera `{ x, y, zoom }`, showTrails, and showShapes (also spelled debug). The caller sets the device-pixel-ratio transform.
 */
export function drawWorld(ctx, world, width, height, options = {}) {
  const camera = options.camera || { x: 0, y: 0, zoom: 1 };
  const zoom = camera.zoom || 1;
  ctx.save();
  ctx.fillStyle = BACKGROUND_COLOR;
  ctx.fillRect(0, 0, width, height);
  ctx.translate(-camera.x * zoom, -camera.y * zoom);
  ctx.scale(zoom, zoom);
  ctx.fillStyle = BACKGROUND_COLOR;
  ctx.fillRect(camera.x - 10, camera.y - 10, width / zoom + 20, height / zoom + 20);

  if (options.showTrails) {
    ctx.strokeStyle = "#5f6fb8"; ctx.lineWidth = 1.5;
    for (const item of [...world.particles, ...world.bodies]) {
      const trail = world.trails?.get(item.id);
      if (!trail || trail.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      for (const p of trail) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = CONSTRAINT_COLOR; ctx.lineWidth = 1;
  ctx.beginPath();
  for (const constraint of world.constraints) {
    ctx.moveTo(constraint.a.position.x, constraint.a.position.y);
    ctx.lineTo(constraint.b.position.x, constraint.b.position.y);
  }
  ctx.stroke();

  for (const particle of world.particles) {
    ctx.fillStyle = KIND_COLORS[particle.kind] || KIND_COLORS.particle;
    ctx.beginPath();
    ctx.arc(particle.position.x, particle.position.y, particle.pinned ? 3.5 : 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const showShapes = options.showShapes ?? options.debug ?? false;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    const color = MATERIALS[body.material]?.color || MATERIALS.default.color;
    ctx.fillStyle = color;
    ctx.beginPath();
    if (outline.kind === "circle") {
      ctx.arc(outline.center.x, outline.center.y, outline.radius, 0, Math.PI * 2);
    } else {
      ctx.moveTo(outline.vertices[0].x, outline.vertices[0].y);
      for (let i = 1; i < outline.vertices.length; i += 1) ctx.lineTo(outline.vertices[i].x, outline.vertices[i].y);
      ctx.closePath();
    }
    ctx.fill();
    if (showShapes) {
      ctx.strokeStyle = DEBUG_COLOR; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }

  // Floor line.
  ctx.strokeStyle = "#4a4c6b"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, world.height - 1); ctx.lineTo(world.width, world.height - 1); ctx.stroke();
  ctx.restore();
}
