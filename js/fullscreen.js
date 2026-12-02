export const CAN_FULLSCREEN = document.fullscreenEnabled === true;

/**
 * Checks whether the page is running in fullscreen right now.
 * @returns {boolean} `true` in fullscreen.
 */
export function isFullscreen() {
  return document.fullscreenElement !== null;
}

/** Switches fullscreen on or off. */
export function toggleFullscreen() {
  if (isFullscreen()) document.exitFullscreen();
  else enterFullscreen();
}

/** Puts the element `.stage` with the game into fullscreen. */
function enterFullscreen() {
  const stage = document.querySelector(".stage");
  stage.requestFullscreen().catch(() => {});
}
