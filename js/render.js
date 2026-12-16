// Canvas drawing of the world state with camera, trails and collision-shape overlays.
import { bodyOutline, MATERIALS } from "./bodies.js";

/** Return the canvas background color, distinct from every body, particle and constraint color. */
export const BACKGROUND_COLOR = "#141522";

/** Return the particle color keyed by particle kind, each distinct from every other kind. */
export const KIND_COLORS = {
  cloth: "#22d3ee",
  soft: "#fbbf24",
  rope: "#f472b6",
  particle: "#34d399",
};

/** Return the constraint line color, distinct from the background and particle colors. */
export const CONSTRAINT_COLOR = "#8b93b8";

/** Return the floor and wall line color. */
export const FLOOR_COLOR = "#64748b";

/** Return the collision-shape debug stroke color. */
export const SHAPE_COLOR = "#fb7185";

/** Return the number of recent positions drawn per trail. */
export const TRAIL_LENGTH = 24;

const trails = new WeakMap();

function recordTrail(target) {
  let points = trails.get(target);
  if (points === undefined) {
    points = [];
    trails.set(target, points);
  }
  const last = points[points.length - 1];
  if (last === undefined || last.x !== target.position.x || last.y !== target.position.y) {
    points.push({ x: target.position.x, y: target.position.y });
    if (points.length > TRAIL_LENGTH) points.shift();
  }
  return points;
}

function drawTrails(ctx, world) {
  ctx.lineWidth = 1.5;
  for (const target of [...world.particles, ...world.bodies]) {
    const points = recordTrail(target);
    if (points.length < 2) continue;
    ctx.strokeStyle = KIND_COLORS[target.kind] ?? MATERIALS[target.material].color;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let index = 1; index < points.length; index += 1) {
      ctx.lineTo(points[index].x, points[index].y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function traceBody(ctx, outline) {
  if (outline.kind === "circle") {
    ctx.beginPath();
    ctx.arc(outline.center.x, outline.center.y, outline.radius, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(outline.vertices[0].x, outline.vertices[0].y);
  for (let index = 1; index < outline.vertices.length; index += 1) {
    ctx.lineTo(outline.vertices[index].x, outline.vertices[index].y);
  }
  ctx.closePath();
}

/** Draw the background, floor, constraints, trails, particles and rigid bodies with camera transform and overlays. */
export function drawWorld(ctx, world, width, height, options = {}) {
  const camera = options.camera ?? { x: 0, y: 0, zoom: 1 };
  const showTrails = options.trails === true;
  const showShapes = options.shapes === true;

  ctx.save();
  ctx.fillStyle = BACKGROUND_COLOR;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
  ctx.lineWidth = 1 / camera.zoom;
  ctx.beginPath();
  for (let x = 0; x <= world.width; x += 80) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, world.height);
  }
  for (let y = 0; y <= world.height; y += 80) {
    ctx.moveTo(0, y);
    ctx.lineTo(world.width, y);
  }
  ctx.stroke();

  ctx.strokeStyle = FLOOR_COLOR;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, world.height);
  ctx.lineTo(world.width, world.height);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, world.height);
  ctx.moveTo(world.width, 0);
  ctx.lineTo(world.width, world.height);
  ctx.stroke();

  ctx.strokeStyle = CONSTRAINT_COLOR;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (const constraint of world.constraints) {
    ctx.moveTo(constraint.a.position.x, constraint.a.position.y);
    ctx.lineTo(constraint.b.position.x, constraint.b.position.y);
  }
  ctx.stroke();

  if (showTrails) drawTrails(ctx, world);

  const bodiesByMaterial = new Map();
  for (const body of world.bodies) {
    let group = bodiesByMaterial.get(body.material);
    if (group === undefined) {
      group = [];
      bodiesByMaterial.set(body.material, group);
    }
    group.push(body);
  }
  for (const [material, group] of bodiesByMaterial) {
    ctx.fillStyle = MATERIALS[material].color;
    ctx.beginPath();
    for (const body of group) traceBody(ctx, bodyOutline(body));
    ctx.fill();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(15, 23, 42, 0.5)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const body of world.bodies) {
    if (body.kind !== "circle") continue;
    ctx.moveTo(body.position.x, body.position.y);
    ctx.lineTo(
      body.position.x + Math.cos(body.angle) * body.radius,
      body.position.y + Math.sin(body.angle) * body.radius,
    );
  }
  ctx.stroke();

  if (showShapes) {
    ctx.save();
    ctx.strokeStyle = SHAPE_COLOR;
    ctx.lineWidth = 1.5 / camera.zoom;
    ctx.setLineDash([4 / camera.zoom, 3 / camera.zoom]);
    ctx.beginPath();
    for (const body of world.bodies) traceBody(ctx, bodyOutline(body));
    ctx.stroke();
    ctx.restore();
  }

  for (const particle of world.particles) {
    ctx.fillStyle = KIND_COLORS[particle.kind] ?? KIND_COLORS.particle;
    ctx.beginPath();
    ctx.arc(particle.position.x, particle.position.y, particle.pinned ? 3.5 : 2.5, 0, Math.PI * 2);
    ctx.fill();
    if (particle.pinned) {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(particle.position.x, particle.position.y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
