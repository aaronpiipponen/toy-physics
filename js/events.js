// Recorded pin and unpin events and their application to the world.
import { pinParticle, unpinParticle } from "./cloth.js";

/** Apply an event to a world and record the stamped event when application succeeds. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  applyEvent(world, stamped);
  world.recordedEvents.push(stamped);
  return stamped;
}

/** Apply a stamped pin or unpin event to the particle named by targetId. */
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
    case "pin": {
      const particle = world.particles.find((item) => item.id === event.targetId);
      if (!particle) throw new Error("pin names no particle");
      pinParticle(world, particle);
      break;
    }
    case "unpin": {
      const particle = world.particles.find((item) => item.id === event.targetId);
      if (!particle) throw new Error("unpin names no particle");
      unpinParticle(world, particle);
      break;
    }
    default:
      throw new Error(`unknown event type ${event.type}`);
  }
}
