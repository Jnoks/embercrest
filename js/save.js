const SAVE_KEY = "embercrest-save";

/**
 * Reads the save from `localStorage`.
 * @returns {Object|null} The save, or `null` if there is none.
 */
export function loadSave() {
  const text = localStorage.getItem(SAVE_KEY);
  if (text === null) return null;
  return JSON.parse(text);
}

/**
 * Writes the save to `localStorage`.
 * @param {Object} progress - Progress, difficulty and hero.
 */
export function storeSave(progress) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
}

/** Deletes the save. */
export function clearSave() {
  localStorage.removeItem(SAVE_KEY);
}
