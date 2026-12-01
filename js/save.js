const SAVE_KEY = "embercrest-save";

/**
 * Liest den Speicherstand aus dem `localStorage`.
 * @returns {Object|null} Der Speicherstand oder `null`, wenn es keinen gibt.
 */
export function loadSave() {
  const text = localStorage.getItem(SAVE_KEY);
  if (text === null) return null;
  return JSON.parse(text);
}

/**
 * Schreibt den Speicherstand in den `localStorage`.
 * @param {Object} progress - Fortschritt, Schwierigkeit und Held.
 */
export function storeSave(progress) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
}

/** Löscht den Speicherstand. */
export function clearSave() {
  localStorage.removeItem(SAVE_KEY);
}
