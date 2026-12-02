import HudImage from "./hud-image.js";

const LABEL_FONT = "8px Silkscreen, monospace";

export default class StatusBar extends HudImage {
  /**
   * Creates a bar whose fill grows with the value.
   * @param {number} x - Left edge of the fill.
   * @param {number} y - Top edge of the fill.
   * @param {number} width - Width of the full fill.
   * @param {number} height - Height of the fill.
   * @param {string} imagePath - Path to the image of the fill.
   * @param {string} name - Name that is written in the bar.
   */
  constructor(x, y, width, height, imagePath, name) {
    super(x, y, width, height, imagePath);
    this.fullWidth = width;
    this.label = "";
    this.name = name;
  }

  /**
   * Adjusts width and label to a value.
   * @param {number} value - The current value.
   * @param {number} max - The highest value.
   */
  setValue(value, max) {
    this.width = Math.round((this.fullWidth * value) / max);
    this.label = `${Math.floor(value)}/${max}`;
  }

  /**
   * Draws the fill and, centred, name and value.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    super.draw(ctx);
    const centerX = this.x + this.fullWidth / 2;
    const centerY = this.y + this.height / 2;
    ctx.font = LABEL_FONT;
    ctx.textBaseline = "middle";
    const text = `${this.name} ${this.label}`;
    const left = Math.round(centerX - (ctx.measureText(text).width + 1) / 2);
    ctx.textAlign = "left";
    ctx.fillStyle = "black";
    ctx.fillText(text, left + 1, centerY + 1);
    ctx.fillStyle = "white";
    ctx.fillText(text, left, centerY);
  }
}
