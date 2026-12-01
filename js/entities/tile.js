import DrawableObject from "./drawable-object.js";

export const TILE_SIZE = 64;

export default class Tile extends DrawableObject {
  /**
   * Erstellt ein Tile der Landschaft.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Obere Kante in Pixeln.
   * @param {string} imagePath - Pfad der Bilddatei.
   */
  constructor(x, y, imagePath) {
    super(x, y, TILE_SIZE, TILE_SIZE);
    this.loadImage(imagePath);
  }
}
