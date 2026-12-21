// Recorded input events and their application to the world.
//
// An event is `{ tick, type, ...fields }`, and a field naming a particle or body carries its world
// `id` as `targetId`. An event stamped tick t is applied before the step that advances the world
// from tick t. Live input enters only through `recordEvent`, so a live run and a replay apply the
// same events at the same ticks. A replay record is `{ seed, preset, events }`. The recorded
// events on `world.recordedEvents` and the transient `world.grab` are not part of a saved scenario.
import { pinParticle, unpinParticle, makeClothPatch } from "./cloth.js";
import { makeFallingCircle, wakeBody } from "./bodies.js";

const ADD_BODY_RADIUS = 16;
const ADD_CLOTH_COLUMNS = 4;
const ADD_CLOTH_ROWS = 3;
const ADD_CLOTH_SPACING = 20;

/**
 * Stamp an input event with the current tick, apply it, append the stamped event to
 * `world.recordedEvents` and return it. An event whose apply throws is not recorded.
 */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  applyEvent(world, stamped);
  world.recordedEvents.push(stamped);
  return stamped;
}

/**
 * Apply one recorded event to the world. Handles `pin`, `unpin`, `grab`, `move`, `release`,
 * `addBody`, `addCloth` and `erase`. Throws on an unknown event type, a missing target id, a
 * particle id missing for `pin` or `unpin`, or a `move` or `release` without an active grab.
 * `addBody` adds one circle at the event point and `addCloth` adds a cloth patch with its top-left
 * particle at the event point. `erase` erases the targeted particle or body, drops the constraints
 * on an erased particle, clears a grab on the erased target and wakes every remaining body.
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
      world.grab = { target: findTarget(world, event.targetId), point: { x: event.point.x, y: event.point.y } };
      return;
    case "move":
      if (world.grab === null) throw new Error("move event without an active grab");
      world.grab.point = { x: event.point.x, y: event.point.y };
      return;
    case "release":
      if (world.grab === null) throw new Error("release event without an active grab");
      world.grab = null;
      return;
    case "addBody":
      makeFallingCircle(world, { x: event.point.x, y: event.point.y }, ADD_BODY_RADIUS);
      return;
    case "addCloth":
      makeClothPatch(world, { x: event.point.x, y: event.point.y }, ADD_CLOTH_COLUMNS, ADD_CLOTH_ROWS, ADD_CLOTH_SPACING);
      return;
    case "erase": {
      const target = findTarget(world, event.targetId);
      if (world.particles.includes(target)) {
        world.particles = world.particles.filter((particle) => particle !== target);
        world.constraints = world.constraints.filter(
          (constraint) => constraint.a !== target && constraint.b !== target,
        );
      } else {
        world.bodies = world.bodies.filter((body) => body !== target);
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
  throw new Error(`no target with id ${id}`);
}
