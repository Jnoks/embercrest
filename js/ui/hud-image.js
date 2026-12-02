import DrawableObject from "../entities/drawable-object.js";

export default class HudImage extends DrawableObject {
  /**
   * Creates an image at a fixed place in the canvas.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Top edge in pixels.
   * @param {number} width - Width in pixels.
   * @param {number} height - Height in pixels.
   * @param {string} imagePath - Path of the image file.
   */
  constructor(x, y, width, height, imagePath) {
    super(x, y, width, height);
    this.loadImage(imagePath);
  }

  /**
   * Checks whether a point lies inside the image.
   * @param {number} x - X position of the point.
   * @param {number} y - Y position of the point.
   * @returns {boolean} `true` if the point lies inside the image.
   */
  contains(x, y) {
    const inside = x >= this.x && x <= this.x + this.width;
    return inside && y >= this.y && y <= this.y + this.height;
  }
}
