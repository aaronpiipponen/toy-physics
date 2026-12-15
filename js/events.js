// Recorded input events and their application to the world.
//
// An event is `{ tick, type, ...fields }`, and a field naming a particle or body carries its world
// `id` as `targetId`. An event stamped tick t is applied before the step that advances the world
// from tick t. Live input enters only through `recordEvent`, so a live run and a replay apply the
// same events at the same ticks. A replay record is `{ seed, preset, events }`. The recorded
// events on `world.recordedEvents` and the transient `world.grab` are not part of a saved scenario.
// Event types: pin, unpin, grab, move, release, add-body, add-cloth and erase.
import { pinParticle, unpinParticle, makeClothPatch } from "./cloth.js";
import { makeFallingCircle, makePolygon, wakeBody, bodyOutline } from "./bodies.js";
import { createWorld, stepWorld } from "./world.js";
import { buildPreset } from "./scenarios.js";

/** Stamp an input event with the current tick, append it to `world.recordedEvents`, apply it and return it. This is the only way live input reaches the world. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  world.recordedEvents.push(stamped);
  applyEvent(world, stamped);
  return stamped;
}

function findParticle(world, id) {
  const particle = world.particles.find((candidate) => candidate.id === id);
  if (particle === undefined) throw new Error(`no particle with id ${id}`);
  return particle;
}

function findBody(world, id) {
  const body = world.bodies.find((candidate) => candidate.id === id);
  if (body === undefined) throw new Error(`no body with id ${id}`);
  return body;
}

function findTarget(world, id) {
  const particle = world.particles.find((candidate) => candidate.id === id);
  if (particle) return particle;
  const body = world.bodies.find((candidate) => candidate.id === id);
  if (body) return body;
  throw new Error(`no particle or body with id ${id}`);
}

/** Return true when a world point lies inside a body's outline. */
export function bodyContainsPoint(body, point) {
  const outline = bodyOutline(body);
  if (outline.kind === "circle") {
    return Math.hypot(point.x - outline.center.x, point.y - outline.center.y) <= outline.radius;
  }
  const verts = outline.vertices;
  let inside = false;
  for (let i = 0, j = verts.length - 1; i < verts.length; j = i, i += 1) {
    const xi = verts[i].x; const yi = verts[i].y; const xj = verts[j].x; const yj = verts[j].y;
    const intersect = ((yi > point.y) !== (yj > point.y)) && (point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Return the grabbable target at a world point: the nearest unpinned particle within 24 pixels, else the first body by id whose outline contains the point, else null.
 */
export function findGrabbable(world, point) {
  let best = null; let bestDist = 24;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const d = Math.hypot(particle.position.x - point.x, particle.position.y - point.y);
    if (d <= bestDist) { bestDist = d; best = particle; }
  }
  if (best) return best;
  const bodies = [...world.bodies].sort((a, b) => a.id - b.id);
  for (const body of bodies) if (bodyContainsPoint(body, point)) return body;
  return null;
}

/** Alias of findGrabbable. */
export const grabbableAt = findGrabbable;

/** Alias of findGrabbable. */
export const findTargetAt = findGrabbable;

function eraseTarget(world, event) {
  let target = null;
  if (event.targetId !== undefined) target = findTarget(world, event.targetId);
  else if (event.point) target = findGrabbable(world, event.point) || findAnyAt(world, event.point);
  if (!target) return null;
  if ("velocity" in target) {
    world.bodies = world.bodies.filter((b) => b !== target);
  } else {
    world.particles = world.particles.filter((p) => p !== target);
    world.constraints = world.constraints.filter((c) => c.a !== target && c.b !== target);
  }
  if (world.grab && world.grab.target === target) world.grab = null;
  for (const body of world.bodies) wakeBody(body);
  return target;
}

function findAnyAt(world, point) {
  let best = null; let bestDist = 24;
  for (const particle of world.particles) {
    const d = Math.hypot(particle.position.x - point.x, particle.position.y - point.y);
    if (d <= bestDist) { bestDist = d; best = particle; }
  }
  return best;
}

/**
 * Apply one recorded event to the world. Throws on an unknown event type or a missing target id. A grab event sets world.grab and wakes a grabbed body; move updates the grab point; release clears it; add-body and add-cloth create through the one body and cloth makers; erase removes the target and wakes every body.
 */
export function applyEvent(world, event) {
  const type = event.type === "addBody" ? "add-body" : event.type === "addCloth" ? "add-cloth" : event.type;
  switch (type) {
    case "pin":
      pinParticle(world, findParticle(world, event.targetId));
      return;
    case "unpin":
      unpinParticle(world, findParticle(world, event.targetId));
      return;
    case "grab": {
      const target = event.targetId !== undefined ? findTarget(world, event.targetId) : findGrabbable(world, event.point);
      if (!target) throw new Error("grab event found no target at its point");
      if ("velocity" in target) wakeBody(target);
      world.grab = { target, point: { x: event.point.x, y: event.point.y } };
      return;
    }
    case "move":
      if (!world.grab) throw new Error("move event with no active grab");
      world.grab.point = { x: event.point.x, y: event.point.y };
      return;
    case "release":
      world.grab = null;
      return;
    case "add-body": {
      const position = event.position || event.point;
      if (!position) throw new Error("add-body event needs a position");
      if (event.bodyKind === "polygon" || event.kind === "polygon" || Array.isArray(event.vertices)) {
        makePolygon(world, position, event.vertices || [{ x: -18, y: -18 }, { x: 18, y: -18 }, { x: 18, y: 18 }, { x: -18, y: 18 }], event.density ?? 1, event.material || "default");
      } else {
        makeFallingCircle(world, position, event.radius ?? 16, event.density ?? 1, event.material || "default");
      }
      return;
    }
    case "add-cloth": {
      const origin = event.origin || event.position || event.point;
      if (!origin) throw new Error("add-cloth event needs an origin");
      makeClothPatch(world, origin, event.columns ?? 6, event.rows ?? 4, event.spacing ?? 22);
      return;
    }
    case "erase":
      eraseTarget(world, event);
      return;
    default:
      throw new Error(`unknown event type: ${event.type}`);
  }
}

/**
 * Replay a record `{ seed, preset, events }` to targetTick: rebuild the seeded preset, apply each event through applyEvent before the step of its tick, and step to the target. Returns the replayed world. Throws on a malformed record.
 */
export function replayRecord(record, targetTick, width = 960, height = 540) {
  if (!record || typeof record.seed !== "number" || !Array.isArray(record.events)) throw new Error("bad replay record: needs a numeric seed and an events array");
  const world = createWorld(record.seed, width, height);
  buildPreset(world, record.preset || "opening");
  world.recordedEvents = [];
  const events = [...record.events].sort((x, y) => x.tick - y.tick);
  let index = 0;
  while (world.tick < targetTick) {
    while (index < events.length && events[index].tick === world.tick) { applyEvent(world, events[index]); index += 1; }
    while (index < events.length && events[index].tick < world.tick) { applyEvent(world, events[index]); index += 1; }
    stepWorld(world);
  }
  return world;
}

/** Alias of replayRecord. */
export const replayScenario = replayRecord;
