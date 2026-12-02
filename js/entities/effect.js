import DrawableObject from "./drawable-object.js";

export default class Effect extends DrawableObject {
  /**
   * Creates an effect that plays an animation once.
   * @param {number} centerX - X position of the centre.
   * @param {number} centerY - Y position of the centre.
   * @param {number} size - Edge length of the image in pixels.
   * @param {Object} animation - The animation of the effect.
   */
  constructor(centerX, centerY, size, animation) {
    super(centerX - size / 2, centerY, size, size);
    this.anchorY = size / 2;
    this.done = false;
    this.setAnimation(animation);
  }

  /**
   * Plays the animation and removes the effect at the end.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    this.animate(delta);
    if (this.isAnimationFinished()) this.done = true;
  }
}
