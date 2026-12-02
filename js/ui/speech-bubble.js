import DrawableObject from "../entities/drawable-object.js";
import SpriteAnimation from "../sprite-animation.js";

const UI_PATH = "./assets/images/ui/";
const BUBBLES = new SpriteAnimation(UI_PATH, "speech-bubble", 2, 0);
const WIDTH = 128;
const HEIGHTS = [57, 77];
const TEXT_Y = 15;
const LINE_HEIGHT = 20;
const TEXT_FONT = "16px Silkscreen, monospace";
const TEXT_COLOR = "#2b2118";
const DURATION = 2.2;

export default class SpeechBubble extends DrawableObject {
  /** Creates an empty speech bubble. */
  constructor() {
    super(0, 0, WIDTH, HEIGHTS[0]);
    this.lines = [];
    this.delay = 0;
    this.timer = 0;
  }

  /**
   * Shows text in the speech bubble, with a delay if wanted.
   * @param {string[]} lines - The lines, two at most.
   * @param {number} [delay] - Waiting time in seconds before the bubble
   *   appears.
   */
  say(lines, delay = 0) {
    this.img = BUBBLES.frames[lines.length - 1];
    this.height = HEIGHTS[lines.length - 1];
    this.lines = lines;
    this.delay = delay;
    this.timer = DURATION;
  }

  /**
   * Counts down the delay first and then the display time.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    if (this.delay > 0) this.delay = Math.max(this.delay - delta, 0);
    else this.timer = Math.max(this.timer - delta, 0);
  }

  /**
   * Checks whether the speech bubble is visible right now.
   * @returns {boolean} `true` after the delay, while the display time is
   *   running.
   */
  isVisible() {
    return this.delay === 0 && this.timer > 0;
  }

  /**
   * Puts the speech bubble at a point above the speaker.
   * @param {number} x - X position of the tip.
   * @param {number} y - Y position of the bottom edge.
   * @param {boolean} toLeft - `true` if the bubble points to the left.
   */
  pointAt(x, y, toLeft) {
    this.facingLeft = toLeft;
    this.x = x;
    if (toLeft) this.x = x - WIDTH;
    this.y = y - this.height;
  }

  /**
   * Draws the speech bubble with its text if it is visible.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    if (!this.isVisible()) return;
    super.draw(ctx);
    ctx.font = TEXT_FONT;
    ctx.fillStyle = TEXT_COLOR;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    for (let i = 0; i < this.lines.length; i++) this.drawLine(ctx, i);
  }

  /**
   * Writes a line centred in the speech bubble.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   * @param {number} i - Number of the line.
   */
  drawLine(ctx, i) {
    const width = ctx.measureText(this.lines[i]).width;
    const x = Math.round(this.x + (WIDTH - width) / 2);
    const y = Math.round(this.y + TEXT_Y + i * LINE_HEIGHT);
    ctx.fillText(this.lines[i], x, y);
  }
}
