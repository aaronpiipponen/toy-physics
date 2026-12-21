// Recorded input events and their application to the world.
//
// An event is `{ tick, type, ...fields }`, and a field naming a particle or body carries its world
// `id` as `targetId`. An event stamped tick t is applied before the step that advances the world
// from tick t. Live input enters only through `recordEvent`, so a live run and a replay apply the
// same events at the same ticks. A replay record is `{ seed, preset, events }`. The recorded
// events on `world.recordedEvents` and the transient `world.grab` are not part of a saved scenario.
import { makeFallingCircle, wakeBody } from "./bodies.js";
import { pinParticle, unpinParticle, makeClothPatch } from "./cloth.js";

const ADD_BODY_RADIUS = 16;
const ADD_CLOTH_COLUMNS = 6;
const ADD_CLOTH_ROWS = 4;
const ADD_CLOTH_SPACING = 20;

/** Stamp an input event with the current tick, append it to `world.recordedEvents`, apply it and return it. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  world.recordedEvents.push(stamped);
  applyEvent(world, stamped);
  return stamped;
}

/**
 * Apply the events due at the world's current tick in recorded order. Starting at `cursor`, each
 * event with `tick === world.tick` is re-recorded through `recordEvent` at that tick, and the
 * function stops at the first event with another tick or at the end of `events`. Returns the next
 * cursor.
 */
export function applyReplayEvents(world, events, cursor) {
  while (cursor < events.length && events[cursor].tick === world.tick) {
    recordEvent(world, events[cursor]);
    cursor += 1;
  }
  return cursor;
}

/** Apply one recorded event to the world. Throws on an unknown event type, a missing target id or a move or release without an active grab. */
export function applyEvent(world, event) {
  switch (event.type) {
    case "pin":
      pinParticle(world, findParticle(world, event.targetId));
      return;
    case "unpin":
      unpinParticle(world, findParticle(world, event.targetId));
      return;
    case "grab":
      world.grab = { target: findTarget(world, event.targetId), point: event.point };
      return;
    case "move":
      if (world.grab === null) throw new Error("no active grab");
      world.grab.point = event.point;
      return;
    case "release":
      if (world.grab === null) throw new Error("no active grab");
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
      if ("velocity" in target) {
        world.bodies.splice(world.bodies.indexOf(target), 1);
      } else {
        world.particles.splice(world.particles.indexOf(target), 1);
        for (let index = world.constraints.length - 1; index >= 0; index -= 1) {
          const constraint = world.constraints[index];
          if (constraint.a === target || constraint.b === target) world.constraints.splice(index, 1);
        }
      }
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
