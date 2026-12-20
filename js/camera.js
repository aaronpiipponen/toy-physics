// Camera pan, zoom, screen-to-world mapping and action dispatch for the canvas view.

/** Return the distance in CSS pixels one pan action shifts the view. */
export const PAN_STEP = 60;

/** Return the factor one zoom action multiplies or divides the zoom by. */
export const ZOOM_FACTOR = 1.25;

/** Return the smallest zoom the camera allows. */
export const MIN_ZOOM = 0.5;

/** Return the largest zoom the camera allows. */
export const MAX_ZOOM = 4;

/** Return a camera at zero offset and zoom 1. */
export function createCamera() {
  return { offsetX: 0, offsetY: 0, zoom: 1 };
}

/** Reset the camera to zero offset and zoom 1. */
export function resetCamera(camera) {
  camera.offsetX = 0;
  camera.offsetY = 0;
  camera.zoom = 1;
}

/** Convert a point in CSS viewport pixels to world units under the camera's offset and zoom. */
export function screenToWorld(camera, point) {
  return {
    x: (point.x - camera.offsetX) / camera.zoom,
    y: (point.y - camera.offsetY) / camera.zoom,
  };
}

/**
 * Apply one camera action to the camera, panning by PAN_STEP or zooming by ZOOM_FACTOR about the
 * viewport centre with zoom clamped to MIN_ZOOM through MAX_ZOOM. Throws on an unknown action.
 */
export function dispatchCameraAction(camera, action, viewport) {
  if (action === "pan-left") {
    camera.offsetX += PAN_STEP;
    return;
  }
  if (action === "pan-right") {
    camera.offsetX -= PAN_STEP;
    return;
  }
  if (action === "pan-up") {
    camera.offsetY += PAN_STEP;
    return;
  }
  if (action === "pan-down") {
    camera.offsetY -= PAN_STEP;
    return;
  }
  if (action === "zoom-in" || action === "zoom-out") {
    const scaled = action === "zoom-in" ? camera.zoom * ZOOM_FACTOR : camera.zoom / ZOOM_FACTOR;
    const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scaled));
    const ratio = nextZoom / camera.zoom;
    camera.offsetX = viewport.width / 2 - (viewport.width / 2 - camera.offsetX) * ratio;
    camera.offsetY = viewport.height / 2 - (viewport.height / 2 - camera.offsetY) * ratio;
    camera.zoom = nextZoom;
    return;
  }
  throw new Error(`unknown camera action: ${action}`);
}
