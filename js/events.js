// Recorded input events and their application to the world.
//
// An event is `{ tick, type, ...fields }`, and a field naming a particle or body carries its world
// `id` as `targetId`. An event stamped tick t is applied before the step that advances the world
// from tick t. Live input enters only through `recordEvent`, so a live run and a replay apply the
// same events at the same ticks. A replay record is `{ seed, preset, events }`. The recorded
// events on `world.recordedEvents` and the transient `world.grab` are not part of a saved scenario.
import { makeFallingCircle, wakeBody } from "./bodies.js";
import { pinParticle, unpinParticle } from "./cloth.js";
import { makeClothPatch } from "./cloth.js";

/** Stamp an input event with the current tick, apply it, append it to `world.recordedEvents` and return it. Application comes first, so an event that throws enters no record. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  applyEvent(world, stamped);
  world.recordedEvents.push(stamped);
  return stamped;
}

const TARGETED_TYPES = new Set(["grab", "erase", "pin", "unpin"]);

/** Apply one recorded event to the world. Throws on a non-object event, a tick that is not a non-negative integer, a targetId that is not an integer on a targeted event, an unknown event type or a missing target id. */
export function applyEvent(world, event) {
  if (event === null || typeof event !== "object" || Array.isArray(event)) {
    throw new Error("event must be an object");
  }
  if (!Number.isInteger(event.tick) || event.tick < 0) {
    throw new Error("event tick must be a non-negative integer");
  }
  if (TARGETED_TYPES.has(event.type) && !Number.isInteger(event.targetId)) {
    throw new Error("event targetId must be an integer");
  }
  switch (event.type) {
    case "grab": {
      const target = [...world.particles, ...world.bodies].find((item) => item.id === event.targetId);
      if (!target) throw new Error("grab names no particle or body");
      world.grab = { target, point: { x: event.point.x, y: event.point.y } };
      return;
    }
    case "move":
      if (!world.grab) throw new Error("move with no grab");
      world.grab.point = { x: event.point.x, y: event.point.y };
      return;
    case "release":
      if (!world.grab) throw new Error("release with no grab");
      world.grab = null;
      return;
    case "addBody": {
      if (!(event.radius > 0)) throw new Error("addBody radius must be positive");
      makeFallingCircle(world, { x: event.point.x, y: event.point.y }, event.radius);
      return;
    }
    case "addCloth": {
      const maxX = Math.max(0, world.width - 196);
      const maxY = Math.max(0, world.height - 112);
      const origin = {
        x: Math.min(Math.max(event.point.x, 0), maxX),
        y: Math.min(Math.max(event.point.y, 0), maxY),
      };
      makeClothPatch(world, origin, 8, 5, 28);
      return;
    }
    case "erase": {
      const particleIndex = world.particles.findIndex((item) => item.id === event.targetId);
      const bodyIndex = particleIndex >= 0 ? -1 : world.bodies.findIndex((item) => item.id === event.targetId);
      if (particleIndex < 0 && bodyIndex < 0) throw new Error("erase names no particle or body");
      let removed;
      if (particleIndex >= 0) {
        [removed] = world.particles.splice(particleIndex, 1);
        world.constraints = world.constraints.filter((constraint) => constraint.a !== removed && constraint.b !== removed);
      } else {
        [removed] = world.bodies.splice(bodyIndex, 1);
      }
      if (world.grab && world.grab.target === removed) world.grab = null;
      for (const body of world.bodies) wakeBody(body);
      return;
    }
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
