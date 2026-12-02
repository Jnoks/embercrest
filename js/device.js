const PORTRAIT = window.matchMedia(
  "(pointer: coarse) and (orientation: portrait)",
);

export const IS_TOUCH = window.matchMedia("(pointer: coarse)").matches;

/**
 * Checks whether a touch device is held in portrait orientation.
 * @returns {boolean} `true` in portrait orientation.
 */
export function isPortrait() {
  return PORTRAIT.matches;
}
