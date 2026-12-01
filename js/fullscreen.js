export const CAN_FULLSCREEN = document.fullscreenEnabled === true;

/**
 * Prüft, ob die Seite gerade im Vollbild läuft.
 * @returns {boolean} `true` im Vollbild.
 */
export function isFullscreen() {
  return document.fullscreenElement !== null;
}

/** Schaltet das Vollbild ein oder aus. */
export function toggleFullscreen() {
  if (isFullscreen()) document.exitFullscreen();
  else enterFullscreen();
}

/** Schaltet das Element `.stage` mit dem Spiel ins Vollbild. */
function enterFullscreen() {
  const stage = document.querySelector(".stage");
  stage.requestFullscreen().catch(() => {});
}
