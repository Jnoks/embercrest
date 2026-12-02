const RETRIES = 3;

export default class Loader {
  /** Erstellt den Zähler für geladene Bilder. */
  constructor() {
    this.total = 0;
    this.loaded = 0;
  }

  /**
   * Erstellt ein Bild und zählt mit, sobald es geladen ist.
   * @param {string} path - Pfad der Bilddatei.
   * @returns {HTMLImageElement} Das Bild, das gerade lädt.
   */
  createImage(path) {
    const img = new Image();
    this.total += 1;
    img.addEventListener("load", () => this.count());
    this.load(img, path, RETRIES);
    return img;
  }

  /**
   * Starts loading an image and sets what happens if it fails.
   * @param {HTMLImageElement} img - The image to load.
   * @param {string} path - Path of the image file.
   * @param {number} retries - Attempts that are left after a failure.
   */
  load(img, path, retries) {
    img.onerror = () => this.retry(img, path, retries);
    img.src = path;
  }

  /**
   * Loads a failed image again. The source is removed first: Safari only
   * fetches the file again after that, and drawing a failed image would stop
   * the game. With no attempt left the image counts as done, so that loading
   * does not hang.
   * @param {HTMLImageElement} img - The image that failed to load.
   * @param {string} path - Path of the image file.
   * @param {number} retries - Attempts that are left.
   */
  retry(img, path, retries) {
    img.removeAttribute("src");
    if (retries === 0) this.count();
    else this.load(img, path, retries - 1);
  }

  /** Zählt ein fertig geladenes Bild. */
  count() {
    this.loaded += 1;
  }

  /**
   * Prüft, ob alle Bilder geladen sind.
   * @returns {boolean} `true`, wenn nichts mehr lädt.
   */
  isDone() {
    return this.loaded === this.total;
  }
}

export const loader = new Loader();
