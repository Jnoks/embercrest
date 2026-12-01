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
    img.addEventListener("error", () => this.count());
    img.src = path;
    return img;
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
