// Recorded pointer events and their application to the world.
import { makeFallingCircle } from "./bodies.js";
import { makeClothPatch } from "./cloth.js";

/** Stamp the event with the world tick, apply it, record it, and return the stamped event. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  applyEvent(world, stamped);
  world.recordedEvents.push(stamped);
  return stamped;
}

/** Apply one recorded grab, move, release, addBody, addCloth or erase event to the world. */
export function applyEvent(world, event) {
  switch (event.type) {
    case "grab": {
      const target = [...world.particles, ...world.bodies].find((item) => item.id === event.targetId);
      if (!target) throw new Error("grab names no particle or body");
      world.grab = { target, point: { x: event.point.x, y: event.point.y } };
      break;
    }
    case "move":
      if (!world.grab) throw new Error("move with no grab");
      world.grab.point = { x: event.point.x, y: event.point.y };
      break;
    case "release":
      if (!world.grab) throw new Error("release with no grab");
      world.grab = null;
      break;
    case "addBody": {
      if (!(event.radius > 0)) throw new Error("addBody radius must be positive");
      const point = { x: event.point.x, y: event.point.y };
      makeFallingCircle(world, point, event.radius);
      break;
    }
    case "addCloth": {
      const maxX = Math.max(0, world.width - 196);
      const maxY = Math.max(0, world.height - 112);
      const origin = {
        x: Math.min(Math.max(event.point.x, 0), maxX),
        y: Math.min(Math.max(event.point.y, 0), maxY),
      };
      makeClothPatch(world, origin, 8, 5, 28);
      break;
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
      break;
    }
    default:
      throw new Error(`unknown event type ${event.type}`);
  }
}
