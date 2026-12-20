// Camera pan, zoom and screen-to-world coordinate mapping.

/** Return the screen-pixel distance a pan press moves the view at zoom 1. */
export const CAMERA_PAN_STEP = 80;

/** Return the factor one zoom press multiplies or divides the zoom by. */
export const CAMERA_ZOOM_FACTOR = 1.25;

/** Return the smallest zoom the camera allows. */
export const CAMERA_MIN_ZOOM = 0.25;

/** Return the largest zoom the camera allows. */
export const CAMERA_MAX_ZOOM = 4;

/** Create a camera centered on a width by height view at zoom 1. */
export function createCamera(width, height) {
  return { center: { x: width / 2, y: height / 2 }, zoom: 1 };
}

/** Pan the camera one step in the named direction, "left", "right", "up" or "down". Throws on any other direction. */
export function panCamera(camera, direction) {
  const distance = CAMERA_PAN_STEP / camera.zoom;
  if (direction === "left") {
    camera.center.x -= distance;
  } else if (direction === "right") {
    camera.center.x += distance;
  } else if (direction === "up") {
    camera.center.y -= distance;
  } else if (direction === "down") {
    camera.center.y += distance;
  } else {
    throw new Error(`no pan direction ${direction}`);
  }
}

/** Zoom the camera in or out by CAMERA_ZOOM_FACTOR, clamped to CAMERA_MIN_ZOOM through CAMERA_MAX_ZOOM. Accepts "in" and "out"; throws on any other direction. */
export function zoomCamera(camera, direction) {
  if (direction === "in") {
    camera.zoom *= CAMERA_ZOOM_FACTOR;
  } else if (direction === "out") {
    camera.zoom /= CAMERA_ZOOM_FACTOR;
  } else {
    throw new Error(`no zoom direction ${direction}`);
  }
  camera.zoom = Math.min(CAMERA_MAX_ZOOM, Math.max(CAMERA_MIN_ZOOM, camera.zoom));
}

/** Return the world point at a CSS-pixel screen point in a width by height view for the camera. */
export function screenToWorld(point, camera, width, height) {
  return {
    x: (point.x - width / 2) / camera.zoom + camera.center.x,
    y: (point.y - height / 2) / camera.zoom + camera.center.y,
  };
}
