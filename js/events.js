// Recorded input events and their application to the world.
//
// An event is `{ tick, type, ...fields }`, and a field naming a particle or body carries its world
// `id` as `targetId`. An event stamped tick t is applied before the step that advances the world
// from tick t. Live input enters only through `recordEvent`, so a live run and a replay apply the
// same events at the same ticks. A replay record is `{ seed, preset, events }`. The recorded
// events on `world.recordedEvents` and the transient `world.grab` are not part of a saved scenario.
import { pinParticle, unpinParticle, makeClothPatch } from "./cloth.js";
import { makeFallingCircle, wakeBody } from "./bodies.js";

/** Stamp an input event with the current tick, append it to `world.recordedEvents`, apply it and return it. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  world.recordedEvents.push(stamped);
  applyEvent(world, stamped);
  return stamped;
}

/**
 * Apply one recorded event to the world. Handles `pin`, `unpin`, `grab`, `move`, `release`,
 * `addBody`, `addCloth` and `erase`; every point and origin is in world coordinates. Throws on an
 * unknown event type, a missing target id or a move or release with no active grab.
 */
export function applyEvent(world, event) {
  switch (event.type) {
    case "pin":
      pinParticle(world, findParticle(world, event.targetId));
      return;
    case "unpin":
      unpinParticle(world, findParticle(world, event.targetId));
      return;
    case "grab":
      world.grab = { target: findTarget(world, event.targetId), point: copyPoint(event.point) };
      return;
    case "move":
      if (world.grab === null) throw new Error("move event with no active grab");
      world.grab.point = copyPoint(event.point);
      return;
    case "release":
      if (world.grab === null) throw new Error("release event with no active grab");
      world.grab = null;
      return;
    case "addBody":
      makeFallingCircle(world, copyPoint(event.point), event.radius);
      return;
    case "addCloth":
      makeClothPatch(world, copyPoint(event.origin), event.columns, event.rows, event.spacing);
      return;
    case "erase": {
      const target = findTarget(world, event.targetId);
      const particleIndex = world.particles.indexOf(target);
      if (particleIndex !== -1) {
        world.particles.splice(particleIndex, 1);
        world.constraints = world.constraints.filter(
          (constraint) => constraint.a !== target && constraint.b !== target,
        );
      } else {
        world.bodies.splice(world.bodies.indexOf(target), 1);
      }
      if (world.grab !== null && world.grab.target === target) world.grab = null;
      for (const body of world.bodies) wakeBody(body);
      return;
    }
    default:
      throw new Error(`unknown event type: ${event.type}`);
  }
}

function findParticle(world, id) {
  const particle = world.particles.find((candidate) => candidate.id === id);
  if (particle === undefined) throw new Error(`no particle with id ${id}`);
  return particle;
}

function findTarget(world, id) {
  const particle = world.particles.find((candidate) => candidate.id === id);
  if (particle !== undefined) return particle;
  const body = world.bodies.find((candidate) => candidate.id === id);
  if (body !== undefined) return body;
  throw new Error(`no particle or body with id ${id}`);
}

function copyPoint(point) {
  return { x: point.x, y: point.y };
}
