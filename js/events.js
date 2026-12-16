// Recorded input events and their application to the world.
//
// An event is `{ tick, type, ...fields }`, and a field naming a particle or body carries its world
// `id` as `targetId`. An event stamped tick t is applied before the step that advances the world
// from tick t. Live input enters only through `recordEvent`, so a live run and a replay apply the
// same events at the same ticks. A replay record is `{ seed, preset, events }`. The recorded
// events on `world.recordedEvents` and the transient `world.grab` are not part of a saved scenario.
import { makeFallingCircle, wakeBody } from "./bodies.js";
import { makeClothPatch, pinParticle, unpinParticle } from "./cloth.js";

/** Return the radius in world units of a body an addBody event adds. */
export const ADD_BODY_RADIUS = 18;

/** Return the column count of a cloth patch an addCloth event adds. */
export const ADD_CLOTH_COLUMNS = 6;

/** Return the row count of a cloth patch an addCloth event adds. */
export const ADD_CLOTH_ROWS = 4;

/** Return the spacing in world units between particles of a cloth patch an addCloth event adds. */
export const ADD_CLOTH_SPACING = 24;

/** Stamp an input event with the current tick, apply it, append it to `world.recordedEvents` and return it. A throwing event is not recorded. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  applyEvent(world, stamped);
  world.recordedEvents.push(stamped);
  return stamped;
}

/** Apply one recorded event to the world. Throws on an unknown event type or a missing target id. */
export function applyEvent(world, event) {
  switch (event.type) {
    case "pin":
      pinParticle(world, findParticle(world, event.targetId));
      return;
    case "unpin":
      unpinParticle(world, findParticle(world, event.targetId));
      return;
    case "grab":
      world.grab = { target: findTarget(world, event.targetId), point: { x: event.point.x, y: event.point.y } };
      return;
    case "move":
      if (world.grab === null) throw new Error("move event with no grab");
      world.grab.point = { x: event.point.x, y: event.point.y };
      return;
    case "release":
      if (world.grab === null) throw new Error("release event with no grab");
      world.grab = null;
      return;
    case "addBody":
      makeFallingCircle(world, event.point, ADD_BODY_RADIUS);
      return;
    case "addCloth":
      makeClothPatch(world, event.point, ADD_CLOTH_COLUMNS, ADD_CLOTH_ROWS, ADD_CLOTH_SPACING);
      return;
    case "erase": {
      const target = findTarget(world, event.targetId);
      if (world.grab !== null && world.grab.target === target) world.grab = null;
      const particleIndex = world.particles.indexOf(target);
      if (particleIndex !== -1) {
        world.particles.splice(particleIndex, 1);
        world.constraints = world.constraints.filter(
          (constraint) => constraint.a !== target && constraint.b !== target,
        );
      } else {
        world.bodies.splice(world.bodies.indexOf(target), 1);
      }
      world.trails.delete(target.id);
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
