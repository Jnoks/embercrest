import DrawableObject from "./drawable-object.js";

export const TILE_SIZE = 64;

export default class Tile extends DrawableObject {
  /**
   * Creates a tile of the landscape.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Top edge in pixels.
   * @param {string} imagePath - Path of the image file.
   */
  constructor(x, y, imagePath) {
    super(x, y, TILE_SIZE, TILE_SIZE);
    this.loadImage(imagePath);
  }
}
