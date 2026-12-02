export const TITLE_COLOR = "#ffa600";
export const SHADOW_COLOR = "#191a0c";
const FONT = "Silkscreen, monospace";

export default class Label {
  /**
   * Creates a text with a shadow that is centred around a point.
   * @param {string} text - The text.
   * @param {number} centerX - X position of the centre.
   * @param {number} centerY - Y position of the centre.
   * @param {number} size - Font size in pixels.
   * @param {string} color - Colour of the font.
   * @param {string} shadowColor - Colour of the shadow.
   */
  constructor(text, centerX, centerY, size, color, shadowColor) {
    this.text = text;
    this.centerX = centerX;
    this.centerY = centerY;
    this.size = size;
    this.color = color;
    this.shadowColor = shadowColor;
    this.weight = "bold";
  }

  /**
   * Draws the shadow first and then the text.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    const pixel = this.size / 8;
    ctx.font = `${this.weight} ${this.size}px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    const width = ctx.measureText(this.text).width;
    const left = Math.round(this.centerX - width / 2);
    ctx.fillStyle = this.shadowColor;
    ctx.fillText(this.text, left + pixel, this.centerY + pixel);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, left, this.centerY);
  }
}
