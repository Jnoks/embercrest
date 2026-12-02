const WIDTH = 960;
const HEIGHT = 540;
const COUNT = 130;
const COLOR = "rgba(214, 232, 255, 0.35)";
const FALL_SPEED = 600;
const DRIFT_SPEED = 80;
const STOP_TIME = 2;

export default class Rain {
  /** Creates the rain with randomly placed drops. */
  constructor() {
    this.amount = 1;
    this.stopping = false;
    this.drops = [];
    for (let i = 0; i < COUNT; i++) {
      this.drops.push(this.createDrop());
    }
  }

  /**
   * Creates a drop at a random place.
   * @returns {Object} The drop with `x`, `y` and `length`.
   */
  createDrop() {
    return {
      x: Math.random() * WIDTH,
      y: Math.random() * HEIGHT,
      length: Math.round(10 + Math.random() * 8),
    };
  }

  /** Lets the rain stop slowly. */
  stop() {
    this.stopping = true;
  }

  /**
   * Thins out the rain when it stops, and moves all drops.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    this.thinOut(delta);
    for (let i = 0; i < this.drops.length; i++) {
      this.moveDrop(this.drops[i], delta);
    }
  }

  /**
   * Reduces the amount of rain once it is supposed to stop.
   * @param {number} delta - Time since the last frame in seconds.
   */
  thinOut(delta) {
    if (!this.stopping) return;
    this.amount = Math.max(this.amount - delta / STOP_TIME, 0);
  }

  /**
   * Lets a drop fall at an angle and puts it back in at the edge.
   * @param {Object} drop - The drop.
   * @param {number} delta - Time since the last frame in seconds.
   */
  moveDrop(drop, delta) {
    drop.y += FALL_SPEED * delta;
    drop.x -= DRIFT_SPEED * delta;
    if (drop.y > HEIGHT) drop.y -= HEIGHT + 2 * drop.length;
    if (drop.x < 0) drop.x += WIDTH;
  }

  /**
   * Draws the number of drops that matches the current amount of rain.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    const visible = this.drops.length * this.amount;
    ctx.fillStyle = COLOR;
    for (let i = 0; i < visible; i++) {
      this.drawDrop(ctx, this.drops[i]);
    }
  }

  /**
   * Draws a drop as two offset strokes.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   * @param {Object} drop - The drop.
   */
  drawDrop(ctx, drop) {
    const x = Math.round(drop.x);
    const y = Math.round(drop.y);
    ctx.fillRect(x, y, 2, drop.length);
    ctx.fillRect(x - 2, y + drop.length, 2, drop.length);
  }
}
