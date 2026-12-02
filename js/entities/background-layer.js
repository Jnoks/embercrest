import DrawableObject from "./drawable-object.js";

export default class BackgroundLayer extends DrawableObject {
  /**
   * Creates a layer of the background that moves more slowly than the camera.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Top edge in pixels.
   * @param {string} imagePath - Path of the image file.
   * @param {number} parallax - Share of the camera movement the layer follows,
   *   at 0 it stands still.
   */
  constructor(x, y, imagePath, parallax) {
    super(x, y, 960, 540);
    this.loadImage(imagePath);
    this.parallax = parallax;
    this.scroll = 0;
  }

  /**
   * Shifts the layer to match the camera.
   * @param {number} cameraX - X position of the camera.
   */
  scrollTo(cameraX) {
    this.scroll = cameraX * this.parallax;
  }

  /**
   * Draws the image twice side by side so that it scrolls without a seam.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    const offset = (this.x - this.scroll) % this.width;
    this.drawAt(ctx, offset);
    this.drawAt(ctx, offset + this.width);
  }
}
