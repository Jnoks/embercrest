import MovableObject from "./movable-object.js";

const FADE_TIME = 0.15;

export default class Projectile extends MovableObject {
  /**
   * Creates a projectile that flies in one direction.
   * @param {number} centerX - X position of the centre.
   * @param {number} y - Y position of the bottom edge of the hitbox.
   * @param {number} width - Width of the image in pixels.
   * @param {number} height - Height of the image in pixels.
   * @param {boolean} facingLeft - `true` if it flies to the left.
   */
  constructor(centerX, y, width, height, facingLeft) {
    super(centerX - width / 2, y, width, height);
    this.facingLeft = facingLeft;
    this.damage = 0;
    this.slowTime = 0;
    this.range = 0;
    this.distance = 0;
    this.alpha = 1;
    this.done = false;
  }

  /**
   * Makes the projectile fly, fade or burst.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    this.animate(delta);
    if (!this.isExploding()) this.fly(delta);
    if (this.isFading()) this.fade(delta);
    if (this.isExploding() && this.isAnimationFinished()) this.done = true;
  }

  /**
   * Moves the projectile and counts the distance flown.
   * @param {number} delta - Time since the last frame in seconds.
   */
  fly(delta) {
    if (this.facingLeft) this.moveLeft(delta);
    else this.moveRight(delta);
    this.y += this.velocityY * delta;
    this.distance += this.speed * delta;
  }

  /**
   * Checks whether the projectile has gone beyond its range.
   * @returns {boolean} `true` if it is fading.
   */
  isFading() {
    return this.distance > this.range && !this.isExploding();
  }

  /**
   * Makes the projectile fade and removes it at the end.
   * @param {number} delta - Time since the last frame in seconds.
   */
  fade(delta) {
    this.alpha = Math.max(this.alpha - delta / FADE_TIME, 0);
    if (this.alpha === 0) this.done = true;
  }

  /**
   * Sets the flight path so that the projectile hits a point.
   * @param {number} x - X position of the target.
   * @param {number} y - Y position of the target.
   */
  aimAt(x, y) {
    const time = Math.abs(x - this.centerX()) / this.speed;
    this.velocityY = (y - this.y) / time;
  }

  /** Starts the burst animation. */
  explode() {
    this.alpha = 1;
    this.setAnimation(this.animations.hit);
  }

  /**
   * Checks whether the projectile is bursting right now.
   * @returns {boolean} `true` while the hit animation is running.
   */
  isExploding() {
    return this.currentAnimation === this.animations.hit;
  }

  /**
   * Checks whether the projectile can still deal damage.
   * @returns {boolean} `true` as long as it flies and is not fading.
   */
  isHitting() {
    return !this.isExploding() && !this.isFading();
  }

  /**
   * Draws the projectile with its opacity.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    super.draw(ctx);
    ctx.restore();
  }
}
