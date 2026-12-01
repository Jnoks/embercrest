const PORTRAIT = window.matchMedia(
  "(pointer: coarse) and (orientation: portrait)",
);

export const IS_TOUCH = window.matchMedia("(pointer: coarse)").matches;

/**
 * Prüft, ob ein Touch-Gerät im Hochformat gehalten wird.
 * @returns {boolean} `true` im Hochformat.
 */
export function isPortrait() {
  return PORTRAIT.matches;
}
