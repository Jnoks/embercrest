export const TITLE_COLOR = "#ffa600";
export const SHADOW_COLOR = "#191a0c";
const FONT = "Silkscreen, monospace";

export default class Label {
  /**
   * Erstellt einen Text mit Schatten, der um einen Punkt zentriert ist.
   * @param {string} text - Der Text.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} centerY - Y-Position der Mitte.
   * @param {number} size - Schriftgröße in Pixeln.
   * @param {string} color - Farbe der Schrift.
   * @param {string} shadowColor - Farbe des Schattens.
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
   * Zeichnet erst den Schatten und dann den Text.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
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
