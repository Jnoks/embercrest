import MovableObject from "./movable-object.js";
import SpriteAnimation from "../sprite-animation.js";

const HEART_PATH = "./assets/images/heart/";
const HEART_SIZE = 32;
const HEART_ANIMATION = new SpriteAnimation(HEART_PATH, "spin", 10, 0.1);

export default class Heart extends MovableObject {
  /**
   * Creates a heart that heals the hero.
   * @param {number} centerX - X position of the centre.
   * @param {number} centerY - Y position of the centre.
   */
  constructor(centerX, centerY) {
    const bottom = centerY + HEART_SIZE / 2;
    super(centerX - HEART_SIZE / 2, bottom, HEART_SIZE, HEART_SIZE);
    this.anchorY = HEART_SIZE;
    this.hitboxWidth = 24;
    this.hitboxHeight = 24;
    this.amount = 25;
    this.done = false;
    this.setAnimation(HEART_ANIMATION);
  }

  /**
   * Plays the animation.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    this.animate(delta);
  }
}
