// Camera state for the canvas view and the pan and zoom operations on it.

/** CSS pixels moved along an axis per pan press. */
export const PAN_STEP = 80;

/** Multiplier applied to the zoom per zoom press. */
export const ZOOM_STEP = 1.25;

/** Smallest zoom, in CSS pixels per world unit, that a zoom-out press reaches. */
export const MIN_ZOOM = 0.5;

/** Largest zoom, in CSS pixels per world unit, that a zoom-in press reaches. */
export const MAX_ZOOM = 4;

/**
 * Return a camera with `x` and `y` as the world coordinate drawn at the canvas top-left corner and
 * `zoom` as CSS pixels per world unit.
 */
export function createCamera() {
  return { x: 0, y: 0, zoom: 1 };
}

/**
 * Pan the camera in place by whole presses. `horizontalSteps` moves the view right for a positive
 * step and left for a negative step, and `verticalSteps` moves it down for a positive step and up
 * for a negative step. Each step moves the camera by `PAN_STEP` CSS pixels converted to world
 * units at the current zoom.
 */
export function panCamera(camera, horizontalSteps, verticalSteps) {
  camera.x += (horizontalSteps * PAN_STEP) / camera.zoom;
  camera.y += (verticalSteps * PAN_STEP) / camera.zoom;
}

/**
 * Return the world point at the center of the current view. `viewportWidth` and
 * `viewportHeight` are the viewport size in CSS pixels, and the returned `x` and `y` are in world
 * units.
 */
export function viewCenter(camera, viewportWidth, viewportHeight) {
  return {
    x: camera.x + viewportWidth / (2 * camera.zoom),
    y: camera.y + viewportHeight / (2 * camera.zoom),
  };
}

/**
 * Zoom the camera in place by `steps` presses while keeping the world point at the viewport center
 * fixed. `viewportWidth` and `viewportHeight` are the viewport size in CSS pixels. The zoom stays
 * between `MIN_ZOOM` and `MAX_ZOOM`.
 */
export function zoomCamera(camera, steps, viewportWidth, viewportHeight) {
  const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, camera.zoom * ZOOM_STEP ** steps));
  camera.x = camera.x + viewportWidth / (2 * camera.zoom) - viewportWidth / (2 * newZoom);
  camera.y = camera.y + viewportHeight / (2 * camera.zoom) - viewportHeight / (2 * newZoom);
  camera.zoom = newZoom;
}
