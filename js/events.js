// Recorded pointer events and their application to the world.

/** Stamp the event with the world tick, record it, apply it, and return the stamped event. */
export function recordEvent(world, event) {
  const stamped = { ...event, tick: world.tick };
  world.recordedEvents.push(stamped);
  applyEvent(world, stamped);
  return stamped;
}

/** Apply one recorded drag event to the world grab state. */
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
    default:
      throw new Error(`unknown event type ${event.type}`);
  }
}
