import DrawableObject from "./drawable-object.js";
import SpriteAnimation from "../sprite-animation.js";

const SUN_PATH = "./assets/images/forest/background/";
const SUN_SIZE = 128;
const SUN_X = 700;
const HIDDEN_Y = 220;
const RISE = 196;

export default class Sun extends DrawableObject {
  /**
   * Creates the sun, which rises when the rain eases off.
   * @param {Object} rain - The rain the sun follows.
   */
  constructor(rain) {
    super(SUN_X, HIDDEN_Y, SUN_SIZE, SUN_SIZE);
    this.rain = rain;
    this.setAnimation(new SpriteAnimation(SUN_PATH, "sun", 4, 0.15));
  }

  /**
   * Animates the sun and raises it the less it rains.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    this.animate(delta);
    this.y = HIDDEN_Y - (1 - this.rain.amount) * RISE;
  }

  /**
   * Does nothing. The sun stands still in the sky.
   * @param {number} cameraX - X position of the camera.
   */
  scrollTo(cameraX) {}
}
