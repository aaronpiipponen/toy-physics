// Recorded input events and their application to the world.
//
// An event is `{ tick, type, ...fields }`, and a field naming a particle or body carries its world
// `id` as `targetId`. An event stamped tick t is applied before the step that advances the world
// from tick t. Live input enters only through `recordEvent`, so a live run and a replay apply the
// same events at the same ticks. A replay record is `{ seed, preset, events }`. The recorded
// events on `world.recordedEvents` and the transient `world.grab` are not part of a saved scenario.
import { makeClothPatch, pinParticle, unpinParticle } from "./cloth.js";
import { makeFallingCircle, wakeBody } from "./bodies.js";

/** Radius in world units of a body added by the addBody event. */
const ADDED_BODY_RADIUS = 16;

/** Number of columns in a cloth patch added by the addCloth event. */
const ADDED_CLOTH_COLUMNS = 4;

/** Number of rows in a cloth patch added by the addCloth event. */
const ADDED_CLOTH_ROWS = 3;

/** Rest spacing in world units between particles of a cloth patch added by the addCloth event. */
const ADDED_CLOTH_SPACING = 20;

/** Stamp an input event with the current tick, append it to `world.recordedEvents`, apply it and return it. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  world.recordedEvents.push(stamped);
  applyEvent(world, stamped);
  return stamped;
}

/** Apply one recorded event to the world. Tool events create or remove items. The erase event removes the target particle and the constraints that reference it, or the target body, clears a grab on the erased item and wakes every body in the world. Throws on an unknown event type, a missing target id or a move or release without an active grab. */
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
      if (world.grab === null) throw new Error("move event with no active grab");
      world.grab.point = event.point;
      return;
    case "release":
      if (world.grab === null) throw new Error("release event with no active grab");
      world.grab = null;
      return;
    case "addBody":
      makeFallingCircle(world, event.point, ADDED_BODY_RADIUS);
      return;
    case "addCloth":
      makeClothPatch(world, event.point, ADDED_CLOTH_COLUMNS, ADDED_CLOTH_ROWS, ADDED_CLOTH_SPACING);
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
  throw new Error(`no particle or body with id ${id}`);
}
