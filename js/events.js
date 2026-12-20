// Recorded input events and their application to the world.
//
// An event is `{ tick, type, ...fields }`, and a field naming a particle or body carries its world
// `id` as `targetId`. An event stamped tick t is applied before the step that advances the world
// from tick t. Live input enters only through `recordEvent`, so a live run and a replay apply the
// same events at the same ticks. A replay record is `{ seed, preset, events }`. The recorded
// events on `world.recordedEvents` and the transient `world.grab` are not part of a saved scenario.
import { pinParticle, unpinParticle } from "./cloth.js";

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

/** Apply one recorded event to the world. Throws on an unknown event type or a missing target id. */
export function applyEvent(world, event) {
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
