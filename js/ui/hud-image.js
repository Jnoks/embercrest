import DrawableObject from "../entities/drawable-object.js";

export default class HudImage extends DrawableObject {
  /**
   * Erstellt ein Bild an einer festen Stelle im Canvas.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Obere Kante in Pixeln.
   * @param {number} width - Breite in Pixeln.
   * @param {number} height - Höhe in Pixeln.
   * @param {string} imagePath - Pfad der Bilddatei.
   */
  constructor(x, y, width, height, imagePath) {
    super(x, y, width, height);
    this.loadImage(imagePath);
  }

  /**
   * Prüft, ob ein Punkt im Bild liegt.
   * @param {number} x - X-Position des Punkts.
   * @param {number} y - Y-Position des Punkts.
   * @returns {boolean} `true`, wenn der Punkt im Bild liegt.
   */
  contains(x, y) {
    const inside = x >= this.x && x <= this.x + this.width;
    return inside && y >= this.y && y <= this.y + this.height;
  }
}
