// Recorded runtime events that apply to and replay on a world.

/** Apply one pin or unpin event to a world particle without recording it. */
export function applyEvent(world, event) {
  if (event.type !== "pin" && event.type !== "unpin") {
    throw new Error(`unknown event type "${event.type}"`);
  }
  if (!Number.isInteger(event.index) || event.index < 0 || event.index >= world.particles.length) {
    throw new Error(`event particle index out of range: ${event.index}`);
  }
  world.particles[event.index].pinned = event.type === "pin";
}

/** Apply one event and record it with the world tick at application time. */
export function recordEvent(world, event) {
  applyEvent(world, event);
  const recorded = { tick: world.tick, type: event.type, index: event.index };
  world.recordedEvents.push(recorded);
  return recorded;
}
