// Pointer tools, camera helpers and the canvas pointer controller.

import { bodyOutline } from "./bodies.js";
import { recordEvent } from "./events.js";
import { distance } from "./vec2.js";

/** Return the greatest distance in world units from a pointer to a particle that still grabs or erases it. */
export const GRAB_RADIUS = 24;

/** Return the smallest zoom factor a camera holds. */
export const ZOOM_MIN = 0.25;

/** Return the greatest zoom factor a camera holds. */
export const ZOOM_MAX = 4;

/** Return the factor one zoom step in or out multiplies the zoom by. */
export const ZOOM_FACTOR = 1.25;

/** Return the distance in world units one arrow key press moves the keyboard cursor. */
export const CURSOR_STEP = 24;

/** Return true when point lies inside a circle outline or a convex polygon outline. Throws on an outline kind it does not know. */
export function outlineContains(outline, point) {
  if (outline.kind === "circle") {
    return distance(outline.center, point) <= outline.radius;
  }
  if (outline.kind === "polygon") {
    let sign = 0;
    for (let index = 0; index < outline.points.length; index += 1) {
      const a = outline.points[index];
      const b = outline.points[(index + 1) % outline.points.length];
      const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
      if (cross !== 0) {
        const edgeSign = cross > 0 ? 1 : -1;
        if (sign === 0) sign = edgeSign;
        else if (edgeSign !== sign) return false;
      }
    }
    return true;
  }
  throw new Error(`no containment test for outline kind ${outline.kind}`);
}

/** Return the outline of a body for the containment test: a circle outline for a circle body and a polygon outline for a polygon body. */
function outlineOf(body) {
  if (body.kind === "circle") return { kind: "circle", center: body.position, radius: body.radius };
  return { kind: "polygon", points: bodyOutline(body) };
}

/** Return the centre of an outline in world coordinates. */
function outlineCenter(outline) {
  if (outline.kind === "circle") return outline.center;
  const total = outline.points.reduce(
    (sum, point) => ({ x: sum.x + point.x, y: sum.y + point.y }),
    { x: 0, y: 0 },
  );
  return { x: total.x / outline.points.length, y: total.y / outline.points.length };
}

/**
 * Return the nearest grabbable target for a point in world coordinates. The nearest unpinned
 * particle within GRAB_RADIUS world units wins. Otherwise the nearest body whose outline contains
 * the point wins, with distance measured to the outline centre. Returns null when neither matches.
 */
export function nearestGrabbable(world, point) {
  let nearestParticle = null;
  let nearestParticleDistance = GRAB_RADIUS;
  for (const particle of world.particles) {
    if (particle.pinned) continue;
    const particleDistance = distance(particle.position, point);
    if (particleDistance <= nearestParticleDistance) {
      nearestParticle = particle;
      nearestParticleDistance = particleDistance;
    }
  }
  if (nearestParticle !== null) return nearestParticle;
  let nearestBody = null;
  let nearestBodyDistance = Infinity;
  for (const body of world.bodies) {
    const outline = outlineOf(body);
    if (!outlineContains(outline, point)) continue;
    const bodyDistance = distance(outlineCenter(outline), point);
    if (bodyDistance < nearestBodyDistance) {
      nearestBody = body;
      nearestBodyDistance = bodyDistance;
    }
  }
  return nearestBody;
}

/**
 * Return the nearest erasable target for a point in world coordinates. The nearest particle of
 * any pinned state within GRAB_RADIUS world units wins. Otherwise the nearest body whose outline
 * contains the point wins, with distance measured to the outline centre. Returns null when
 * neither matches.
 */
export function nearestErasable(world, point) {
  let nearestParticle = null;
  let nearestParticleDistance = GRAB_RADIUS;
  for (const particle of world.particles) {
    const particleDistance = distance(particle.position, point);
    if (particleDistance <= nearestParticleDistance) {
      nearestParticle = particle;
      nearestParticleDistance = particleDistance;
    }
  }
  if (nearestParticle !== null) return nearestParticle;
  let nearestBody = null;
  let nearestBodyDistance = Infinity;
  for (const body of world.bodies) {
    const outline = outlineOf(body);
    if (!outlineContains(outline, point)) continue;
    const bodyDistance = distance(outlineCenter(outline), point);
    if (bodyDistance < nearestBodyDistance) {
      nearestBody = body;
      nearestBodyDistance = bodyDistance;
    }
  }
  return nearestBody;
}

/** Return a camera at the world origin at zoom 1. `x` and `y` are the world coordinates at the top left of the view. */
export function createCamera() {
  return { x: 0, y: 0, zoom: 1 };
}

/** Return the world point for a CSS pixel point relative to the canvas box. */
export function screenToWorld(camera, point) {
  return { x: camera.x + point.x / camera.zoom, y: camera.y + point.y / camera.zoom };
}

/** Move the camera by a step in CSS pixels. */
export function panCamera(camera, dxCss, dyCss) {
  camera.x += dxCss / camera.zoom;
  camera.y += dyCss / camera.zoom;
}

/** Multiply the zoom by factor, clamped to [ZOOM_MIN, ZOOM_MAX], holding the world point at the view centre fixed. `viewWidth` and `viewHeight` are CSS pixels. */
export function zoomCamera(camera, factor, viewWidth, viewHeight) {
  const centre = screenToWorld(camera, { x: viewWidth / 2, y: viewHeight / 2 });
  camera.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, camera.zoom * factor));
  camera.x = centre.x - viewWidth / 2 / camera.zoom;
  camera.y = centre.y - viewHeight / 2 / camera.zoom;
}

/** Clamp the camera offsets so the view stays inside the world extent. View and world sizes are in CSS pixels and world units. */
export function clampCamera(camera, viewWidth, viewHeight, worldWidth, worldHeight) {
  camera.x = Math.min(Math.max(camera.x, 0), Math.max(0, worldWidth - viewWidth / camera.zoom));
  camera.y = Math.min(Math.max(camera.y, 0), Math.max(0, worldHeight - viewHeight / camera.zoom));
}

/**
 * Register pointer handlers on the canvas for every tool and return the tool controller.
 * `screenToWorldPoint(cssPoint)` returns the world point for a CSS pixel point relative to the
 * canvas box. Handlers only call `recordEvent`. Dragging a target records grab, move and release
 * events. Leaving the drag tool mid-drag records a release. A grab recorded on a world that
 * `getWorld` no longer returns is dropped with no event recorded on the current world.
 */
export function createPointerTools(canvas, getWorld, screenToWorldPoint) {
  let tool = null;
  let heldWorld = null;
  let heldTarget = null;
  let heldPointerId = null;

  function dropHeld() {
    heldWorld = null;
    heldTarget = null;
    heldPointerId = null;
  }

  function releaseHeld() {
    if (heldWorld === null) return;
    const world = heldWorld;
    const target = heldTarget;
    dropHeld();
    if (getWorld() === world && world.grab !== null && world.grab.target === target) {
      recordEvent(world, { type: "release" });
    }
  }

  function worldPoint(event) {
    const box = canvas.getBoundingClientRect();
    return screenToWorldPoint({ x: event.clientX - box.left, y: event.clientY - box.top });
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.isPrimary === false || event.button !== 0) return;
    if (tool === null) return;
    const world = getWorld();
    const point = worldPoint(event);
    if (tool === "drag") {
      if (world.grab !== null || heldWorld !== null) return;
      const target = nearestGrabbable(world, point);
      if (target === null) return;
      heldWorld = world;
      heldTarget = target;
      heldPointerId = event.pointerId;
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
      recordEvent(world, { type: "grab", targetId: target.id, point });
    } else if (tool === "addBody") {
      recordEvent(world, { type: "addBody", point });
    } else if (tool === "addCloth") {
      recordEvent(world, { type: "addCloth", point });
    } else if (tool === "erase") {
      const target = nearestErasable(world, point);
      if (target !== null) recordEvent(world, { type: "erase", targetId: target.id });
    }
  });
  canvas.addEventListener("pointermove", (event) => {
    if (tool !== "drag" || heldWorld === null || event.pointerId !== heldPointerId) return;
    if (getWorld() !== heldWorld || heldWorld.grab === null || heldWorld.grab.target !== heldTarget) {
      dropHeld();
      return;
    }
    recordEvent(heldWorld, { type: "move", point: worldPoint(event) });
  });
  canvas.addEventListener("pointerup", (event) => {
    if (event.pointerId !== heldPointerId) return;
    releaseHeld();
  });
  canvas.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== heldPointerId) return;
    releaseHeld();
  });

  return {
    /** Select the active tool, one of "drag", "addBody", "addCloth", "erase" or null. Leaving the drag tool mid-drag records a release. */
    setTool(nextTool) {
      if (tool === "drag" && nextTool !== "drag") releaseHeld();
      tool = nextTool;
    },
  };
}

/**
 * Register pointer handlers on the canvas and return the drag controller. The controller maps a
 * pointer through the canvas box scaled by the backing store size, and records grab, move and
 * release events on the world that `getWorld` returns. `setEnabled(false)` mid-drag records a
 * release.
 */
export function createPointerDrag(canvas, getWorld) {
  const tools = createPointerTools(canvas, getWorld, (point) => {
    const box = canvas.getBoundingClientRect();
    const scaleX = box.width === 0 ? 1 : canvas.width / box.width;
    const scaleY = box.height === 0 ? 1 : canvas.height / box.height;
    return { x: point.x * scaleX, y: point.y * scaleY };
  });

  return {
    /** Enable or disable the drag. Disabling mid-drag records a release on the current world. */
    setEnabled(nextEnabled) {
      tools.setTool(nextEnabled ? "drag" : null);
    },
  };
}

/**
 * Return keyboard tool handlers for the world that `getWorld` returns. The cursor is null until
 * the first handled key, starts at the centre of the current world at that press, and is clamped
 * inside the world on every move. Arrow keys move the cursor and pull a held keyboard grab.
 * `KeyG` grabs at the cursor and releases on keyup, `KeyB` adds a body at the cursor,
 * `KeyC` adds cloth at the cursor and
 * `KeyE` erases at the cursor, each through `recordEvent`. A grab held on a world that
 * `getWorld` no longer returns is dropped with nothing recorded on the current world.
 */
export function createKeyboardTools(getWorld) {
  let cursor = null;
  let heldWorld = null;
  let heldTarget = null;

  function copyCursor() {
    return { x: cursor.x, y: cursor.y };
  }

  function ensureCursor(world) {
    if (cursor === null) cursor = { x: world.width / 2, y: world.height / 2 };
  }

  function clampCursor(world) {
    cursor.x = Math.min(Math.max(cursor.x, 0), world.width);
    cursor.y = Math.min(Math.max(cursor.y, 0), world.height);
  }

  function hasModifier(event) {
    return Boolean(event.ctrlKey || event.metaKey || event.altKey);
  }

  return {
    /** Return a copy of the keyboard cursor, or null before the first handled key. */
    getCursor() {
      return cursor === null ? null : copyCursor();
    },
    /** Handle one keydown event and return true when the key is recognised and handled. */
    handleKeyDown(event) {
      if (hasModifier(event)) return false;
      const world = getWorld();
      if (
        event.code === "ArrowLeft" ||
        event.code === "ArrowRight" ||
        event.code === "ArrowUp" ||
        event.code === "ArrowDown"
      ) {
        ensureCursor(world);
        if (event.code === "ArrowLeft") cursor.x -= CURSOR_STEP;
        if (event.code === "ArrowRight") cursor.x += CURSOR_STEP;
        if (event.code === "ArrowUp") cursor.y -= CURSOR_STEP;
        if (event.code === "ArrowDown") cursor.y += CURSOR_STEP;
        clampCursor(world);
        if (heldWorld !== null) {
          if (
            getWorld() !== heldWorld ||
            heldWorld.grab === null ||
            heldWorld.grab.target !== heldTarget
          ) {
            heldWorld = null;
            heldTarget = null;
          } else {
            recordEvent(heldWorld, { type: "move", point: copyCursor() });
          }
        }
        return true;
      }
      if (event.code === "KeyG") {
        ensureCursor(world);
        clampCursor(world);
        if (event.repeat) return true;
        if (heldWorld !== null) {
          if (
            getWorld() === heldWorld &&
            heldWorld.grab !== null &&
            heldWorld.grab.target === heldTarget
          ) {
            return true;
          }
          heldWorld = null;
          heldTarget = null;
        }
        if (world.grab !== null) return true;
        const target = nearestGrabbable(world, cursor);
        if (target !== null) {
          heldWorld = world;
          heldTarget = target;
          recordEvent(world, { type: "grab", targetId: target.id, point: copyCursor() });
        }
        return true;
      }
      if (event.code === "KeyB") {
        ensureCursor(world);
        clampCursor(world);
        if (!event.repeat) recordEvent(world, { type: "addBody", point: copyCursor() });
        return true;
      }
      if (event.code === "KeyC") {
        ensureCursor(world);
        clampCursor(world);
        if (!event.repeat) recordEvent(world, { type: "addCloth", point: copyCursor() });
        return true;
      }
      if (event.code === "KeyE") {
        ensureCursor(world);
        clampCursor(world);
        if (!event.repeat) {
          const target = nearestErasable(world, cursor);
          if (target !== null) recordEvent(world, { type: "erase", targetId: target.id });
        }
        return true;
      }
      return false;
    },
    /** Handle one keyup event and return true when the key is recognised and handled. */
    handleKeyUp(event) {
      if (event.code !== "KeyG") return false;
      if (heldWorld !== null) {
        const held = heldWorld;
        const target = heldTarget;
        heldWorld = null;
        heldTarget = null;
        if (getWorld() === held && held.grab !== null && held.grab.target === target) {
          recordEvent(held, { type: "release" });
        }
      }
      return true;
    },
  };
}
