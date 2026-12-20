// Pure camera state and transforms between screen CSS pixels and world coordinates.

/** The factor one zoom step multiplies the camera zoom by. */
export const ZOOM_FACTOR = 1.25;

/** The viewport distance in CSS pixels of one pan control press. */
export const PAN_STEP = 80;

/**
 * Create a camera whose `x` and `y` are the world coordinates at the canvas's top-left CSS pixel
 * corner and whose `zoom` is the CSS pixels per world unit.
 */
export function createCamera() {
  return { x: 0, y: 0, zoom: 1 };
}

/** Return the world point drawn at the screen CSS point `point`. */
export function screenToWorld(camera, point) {
  return { x: camera.x + point.x / camera.zoom, y: camera.y + point.y / camera.zoom };
}

/**
 * Move the camera origin by `dx` and `dy` CSS pixels in viewport directions, so positive values
 * move the viewport right and down and shift a fixed world point left and up on screen.
 */
export function panCamera(camera, dx, dy) {
  camera.x += dx / camera.zoom;
  camera.y += dy / camera.zoom;
}

/**
 * Multiply the camera zoom by `factor` while keeping the world point under the screen point
 * `anchorScreen` drawn at that same screen point.
 */
export function zoomCamera(camera, factor, anchorScreen) {
  const before = screenToWorld(camera, anchorScreen);
  camera.zoom *= factor;
  const after = screenToWorld(camera, anchorScreen);
  camera.x += before.x - after.x;
  camera.y += before.y - after.y;
}
