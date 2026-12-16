// Recorded input events and their application to the world.
//
// An event is `{ tick, type, ...fields }`, and a field naming a particle carries its world
// `id` as `targetId`. An event stamped tick t is applied before the step that advances the world
// from tick t. Live input enters only through `recordEvent`, so a live run and a replay apply the
// same events at the same ticks. A replay record is `{ seed, preset, events }`. The recorded
// events on `world.recordedEvents` and the transient `world.grab` are not part of a saved scenario.
import { pinParticle, unpinParticle } from "./cloth.js";

/** Stamp an input event with the current tick, apply it, append it to `world.recordedEvents` and return it. Application comes first, so an event that throws enters no record. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  applyEvent(world, stamped);
  world.recordedEvents.push(stamped);
  return stamped;
}

/** Apply one recorded event to the world. Throws on a non-object event, a tick that is not a non-negative integer, a targetId that is not an integer, an unknown event type or a missing target id. */
export function applyEvent(world, event) {
  if (event === null || typeof event !== "object" || Array.isArray(event)) {
    throw new Error("event must be an object");
  }
  if (!Number.isInteger(event.tick) || event.tick < 0) {
    throw new Error("event tick must be a non-negative integer");
  }
  if (!Number.isInteger(event.targetId)) {
    throw new Error("event targetId must be an integer");
  }
  switch (event.type) {
    case "pin":
      pinParticle(world, findParticle(world, event.targetId));
      return;
    case "unpin":
      unpinParticle(world, findParticle(world, event.targetId));
      return;
    default:
      throw new Error(`unknown event type: ${event.type}`);
  }
}

function findParticle(world, id) {
  const particle = world.particles.find((candidate) => candidate.id === id);
  if (particle === undefined) throw new Error(`no particle with id ${id}`);
  return particle;
}
