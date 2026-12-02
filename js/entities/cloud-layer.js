import BackgroundLayer from "./background-layer.js";

export default class CloudLayer extends BackgroundLayer {
  /**
   * Creates a cloud layer that drifts to the left by itself.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Top edge in pixels.
   * @param {string} imagePath - Path of the image file.
   * @param {number} parallax - Share of the camera movement the layer follows.
   * @param {number} speed - Speed of the clouds in pixels per second.
   */
  constructor(x, y, imagePath, parallax, speed) {
    super(x, y, imagePath, parallax);
    this.speed = speed;
  }

  /**
   * Lets the clouds drift to the left.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    this.x -= this.speed * delta;
  }
}
