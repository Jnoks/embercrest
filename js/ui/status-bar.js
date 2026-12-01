import HudImage from "./hud-image.js";

const LABEL_FONT = "8px Silkscreen, monospace";

export default class StatusBar extends HudImage {
  /**
   * Erstellt einen Balken, dessen Füllung mit dem Wert wächst.
   * @param {number} x - Linke Kante der Füllung.
   * @param {number} y - Obere Kante der Füllung.
   * @param {number} width - Breite der vollen Füllung.
   * @param {number} height - Höhe der Füllung.
   * @param {string} imagePath - Pfad zum Bild der Füllung.
   * @param {string} name - Name, der im Balken steht.
   */
  constructor(x, y, width, height, imagePath, name) {
    super(x, y, width, height, imagePath);
    this.fullWidth = width;
    this.label = "";
    this.name = name;
  }

  /**
   * Passt Breite und Beschriftung an einen Wert an.
   * @param {number} value - Der aktuelle Wert.
   * @param {number} max - Der höchste Wert.
   */
  setValue(value, max) {
    this.width = Math.round((this.fullWidth * value) / max);
    this.label = `${Math.floor(value)}/${max}`;
  }

  /**
   * Zeichnet die Füllung und mittig Name und Wert.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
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
