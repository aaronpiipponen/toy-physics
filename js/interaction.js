// Pointer hit testing and the canvas pointer and keyboard tools that record drag, add and erase events.
import { bodyOutline } from "./bodies.js";
import { recordEvent } from "./events.js";

const GRAB_RADIUS = 24;
// CSS pixels the keyboard cursor moves per arrow press.
const KEYBOARD_STEP = 20;

/**
 * Return true when the point lies inside a circle outline's radius or inside a convex polygon
 * outline's vertices. A polygon outline carries `points`, its world-space vertices in order around
 * the polygon. Throws on an outline kind it does not know.
 */
export function outlineContains(outline, point) {
  if (outline.kind === "circle") {
    const dx = point.x - outline.center.x;
    const dy = point.y - outline.center.y;
    return dx * dx + dy * dy <= outline.radius * outline.radius;
  }
  if (outline.kind === "polygon") return polygonContains(outline.points, point);
  throw new Error(`no outline kind ${outline.kind}`);
}

/**
 * Return the nearest unpinned particle within 24 pixels of the point, else the nearest body whose
 * `bodyOutline` contains the point, else null. Bodies are ranked by the distance from the point to
 * the outline center.
 */
export function nearestGrabbable(world, point) {
  return nearestParticle(world, point, false) ?? nearestBody(world, point);
}

/**
 * Return the nearest particle within 24 pixels of the point, including pinned particles, else the
 * nearest body whose `bodyOutline` contains the point, else null. Bodies are ranked by the distance
 * from the point to the outline center.
 */
export function nearestErasable(world, point) {
  return nearestParticle(world, point, true) ?? nearestBody(world, point);
}

/**
 * Create the canvas pointer and keyboard tools controller. `setTool(tool)` selects `null`,
 * `"drag"`, `"addBody"`, `"addCloth"` or `"erase"` and ends any held drag or keyboard grab by
 * recording its release when `getWorld()` returns the held world. `getKeyboardPoint()` returns the
 * keyboard cursor in world coordinates, or null before the first arrow or tool key.
 *
 * The controller attaches the pointer listeners on `canvas` once and one `keydown` listener on
 * `canvas.ownerDocument` once. Pointer presses map through the camera from `getCamera()` into world
 * coordinates. One action at a time: while a pointer drag is held, a second pointer press, the
 * arrow keys and the `G`, `B`, `C` and `E` keys are ignored, while the keyboard pause, single-step
 * and reset keys act. While a keyboard grab is held, pointer presses and the `B`, `C` and `E` keys
 * are ignored, while `G`, the arrow keys and the keyboard pause, single-step and reset keys act.
 * The keyboard cursor starts at the canvas center on the first arrow or tool key and moves by
 * `KEYBOARD_STEP` CSS pixels per arrow press converted by the zoom. `G` grabs the nearest grabbable
 * target at the cursor or releases the held grab, `B` adds a body at the cursor, `C` adds a cloth
 * patch at the cursor and `E` erases the nearest target at the cursor. A drag or keyboard grab
 * ends without recording a release when `getWorld()` returns a different world, and a pointer
 * press or handled key clears such a stale hold before its other checks. The pointer and keyboard
 * handlers call only `recordEvent` for world changes and read the current world through
 * `getWorld()`.
 */
export function createPointerTools(canvas, getWorld, getCamera) {
  let tool = null;
  let drag = null;
  let keyboardPoint = null;
  let keyboardGrab = null;

  function worldPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const camera = getCamera();
    return {
      x: camera.x + (clientX - rect.left) / camera.zoom,
      y: camera.y + (clientY - rect.top) / camera.zoom,
    };
  }

  function ensureKeyboardPoint() {
    if (keyboardPoint === null) {
      const rect = canvas.getBoundingClientRect();
      keyboardPoint = worldPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
    return keyboardPoint;
  }

  function keyboardPointCopy() {
    return { x: keyboardPoint.x, y: keyboardPoint.y };
  }

  function endDrag(recordRelease) {
    const { pointerId } = drag;
    drag = null;
    if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    if (recordRelease) recordEvent(getWorld(), { type: "release" });
  }

  function onPointerDown(event) {
    const world = getWorld();
    if (drag !== null && world !== drag.world) endDrag(false);
    if (keyboardGrab !== null && world !== keyboardGrab.world) keyboardGrab = null;
    if (tool === null || event.button !== 0 || drag !== null || keyboardGrab !== null) return;
    const point = worldPoint(event.clientX, event.clientY);
    if (tool === "drag") {
      const target = nearestGrabbable(world, point);
      if (target === null) return;
      drag = { pointerId: event.pointerId, world };
      canvas.setPointerCapture(event.pointerId);
      recordEvent(world, { type: "grab", targetId: target.id, point });
      return;
    }
    if (tool === "erase") {
      const target = nearestErasable(world, point);
      if (target === null) return;
      recordEvent(world, { type: "erase", targetId: target.id });
      return;
    }
    recordEvent(world, { type: tool, point });
  }

  function onPointerMove(event) {
    if (tool === null || drag === null || event.pointerId !== drag.pointerId) return;
    const world = getWorld();
    if (world !== drag.world) {
      // A reset creates a fresh world with a null grab, so a held drag ends without recording an event.
      endDrag(false);
      return;
    }
    recordEvent(world, { type: "move", point: worldPoint(event.clientX, event.clientY) });
  }

  function onPointerEnd(event) {
    if (tool === null || drag === null || event.pointerId !== drag.pointerId) return;
    endDrag(getWorld() === drag.world);
  }

  function onKeyDown(event) {
    const world = getWorld();
    if (drag !== null && world !== drag.world) endDrag(false);
    if (keyboardGrab !== null && world !== keyboardGrab.world) keyboardGrab = null;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const handled = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "g", "b", "c", "e"];
    if (!handled.includes(key)) return;
    event.preventDefault();
    if (drag !== null) return;
    if (event.repeat && key !== "ArrowLeft" && key !== "ArrowRight" && key !== "ArrowUp" && key !== "ArrowDown") {
      return;
    }
    if (key !== "g" && key !== "b" && key !== "c" && key !== "e") {
      ensureKeyboardPoint();
      const step = KEYBOARD_STEP / getCamera().zoom;
      if (key === "ArrowLeft") keyboardPoint.x -= step;
      else if (key === "ArrowRight") keyboardPoint.x += step;
      else if (key === "ArrowUp") keyboardPoint.y -= step;
      else keyboardPoint.y += step;
      if (keyboardGrab !== null) {
        recordEvent(keyboardGrab.world, { type: "move", point: keyboardPointCopy() });
      }
      return;
    }
    if (key === "g") {
      if (keyboardGrab !== null) {
        const heldWorld = keyboardGrab.world;
        keyboardGrab = null;
        recordEvent(heldWorld, { type: "release" });
        return;
      }
      ensureKeyboardPoint();
      const target = nearestGrabbable(world, keyboardPoint);
      if (target === null) return;
      keyboardGrab = { world };
      recordEvent(world, { type: "grab", targetId: target.id, point: keyboardPointCopy() });
      return;
    }
    if (keyboardGrab !== null) return;
    ensureKeyboardPoint();
    if (key === "e") {
      const target = nearestErasable(world, keyboardPoint);
      if (target === null) return;
      recordEvent(world, { type: "erase", targetId: target.id });
      return;
    }
    recordEvent(world, { type: key === "b" ? "addBody" : "addCloth", point: keyboardPointCopy() });
  }

  function setTool(nextTool) {
    if (drag !== null) endDrag(getWorld() === drag.world);
    if (keyboardGrab !== null) {
      if (getWorld() === keyboardGrab.world) recordEvent(getWorld(), { type: "release" });
      keyboardGrab = null;
    }
    tool = nextTool;
  }

  function getKeyboardPoint() {
    return keyboardPoint;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerEnd);
  canvas.addEventListener("pointercancel", onPointerEnd);
  canvas.ownerDocument.addEventListener("keydown", onKeyDown);

  return { setTool, getKeyboardPoint };
}

function nearestParticle(world, point, includePinned) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const particle of world.particles) {
    if (!includePinned && particle.pinned) continue;
    const distance = Math.hypot(particle.position.x - point.x, particle.position.y - point.y);
    if (distance <= GRAB_RADIUS && distance < nearestDistance) {
      nearest = particle;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function nearestBody(world, point) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const body of world.bodies) {
    const outline = bodyOutline(body);
    if (!outlineContains(outline, point)) continue;
    const center = outlineCenter(outline);
    const distance = Math.hypot(center.x - point.x, center.y - point.y);
    if (distance < nearestDistance) {
      nearest = body;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function polygonContains(points, point) {
  let side = 0;
  for (let index = 0; index < points.length; index += 1) {
    const from = points[index];
    const to = points[(index + 1) % points.length];
    const cross = (to.x - from.x) * (point.y - from.y) - (to.y - from.y) * (point.x - from.x);
    if (cross === 0) continue;
    const currentSide = cross > 0 ? 1 : -1;
    if (side === 0) side = currentSide;
    else if (side !== currentSide) return false;
  }
  return true;
}

function outlineCenter(outline) {
  if (outline.kind === "circle") return outline.center;
  let x = 0;
  let y = 0;
  for (const vertex of outline.points) {
    x += vertex.x;
    y += vertex.y;
  }
  return { x: x / outline.points.length, y: y / outline.points.length };
}
