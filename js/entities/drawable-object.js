import { loader } from "../loader.js";

export default class DrawableObject {
  /**
   * Creates an object that draws an image at a position.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Y position: the top edge, for figures the foot line.
   * @param {number} width - Width in pixels.
   * @param {number} height - Height in pixels.
   */
  constructor(x, y, width, height) {
    this.img = null;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.anchorY = 0;
    this.anchorX = width / 2;
    this.facingLeft = false;
    this.frameIndex = 0;
    this.frameTimer = 0;
    this.currentAnimation = null;
  }

  /**
   * Loads a single image for the object.
   * @param {string} path - Path of the image file.
   */
  loadImage(path) {
    this.img = loader.createImage(path);
  }

  /**
   * Switches the animation and starts it from the beginning.
   * @param {Object} animation - The new animation.
   */
  setAnimation(animation) {
    if (this.currentAnimation === animation) return;
    this.currentAnimation = animation;
    this.frameIndex = 0;
    this.frameTimer = 0;
    this.img = animation.frames[0];
  }

  /**
   * Switches to the next frame once the frame duration has passed.
   * @param {number} delta - Time since the last frame in seconds.
   */
  animate(delta) {
    if (this.isAnimationFinished()) return;
    this.frameTimer += delta;
    if (this.frameTimer >= this.currentAnimation.frameDuration) {
      this.frameTimer -= this.currentAnimation.frameDuration;
      this.frameIndex =
        (this.frameIndex + 1) % this.currentAnimation.frames.length;
      this.img = this.currentAnimation.frames[this.frameIndex];
      if (this.frameIndex === 0)
        this.frameTimer -= this.currentAnimation.loopPause;
    }
  }

  /**
   * Checks whether an animation without a loop has reached its last frame.
   * @returns {boolean} `true` if the animation is at its end.
   */
  isAnimationFinished() {
    const lastIndex = this.currentAnimation.frames.length - 1;
    return !this.currentAnimation.loop && this.frameIndex === lastIndex;
  }

  /**
   * Returns the empty margin of the current animation.
   * @returns {number} Margin in pixels, 0 without an animation.
   */
  framePadding() {
    if (!this.currentAnimation) return 0;
    return this.currentAnimation.padding;
  }

  /**
   * Draws the object at its position.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    this.drawAt(ctx, this.x);
  }

  /**
   * Draws the object at an x position, mirrored when it faces left. An image
   * that failed to load is skipped, because drawing it would stop the game.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   * @param {number} x - Left edge to draw at.
   */
  drawAt(ctx, x) {
    if (!this.img || this.img.naturalWidth === 0) return;
    const padding = this.framePadding();
    const top = this.y - this.anchorY - padding;
    const width = this.width + padding * 2;
    const height = this.height + padding * 2;
    ctx.save();
    ctx.translate(Math.round(x), 0);
    if (this.facingLeft) this.mirror(ctx);
    ctx.drawImage(this.img, -padding, top, width, height);
    ctx.restore();
  }

  /**
   * Mirrors the drawing around the centre of the figure.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  mirror(ctx) {
    ctx.translate(2 * this.anchorX, 0);
    ctx.scale(-1, 1);
  }

  /**
   * Does nothing here. Subclasses move in this method.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {}
}
