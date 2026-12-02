import MovableObject from "./movable-object.js";

export default class Trap extends MovableObject {
  /**
   * Creates a trap. The world tells it where the hero is.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Y position of the foot line.
   * @param {number} width - Width of the image in pixels.
   * @param {number} height - Height of the image in pixels.
   */
  constructor(x, y, width, height) {
    super(x, y, width, height);
    this.damage = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.done = false;
  }

  /** Does nothing. Only some traps react to a touch. */
  touch() {}

  /**
   * Tells whether the trap deals damage right now.
   * @returns {boolean} Always `false`, the subclasses decide that themselves.
   */
  isHitting() {
    return false;
  }
}
