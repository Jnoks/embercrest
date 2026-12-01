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
  /** Erstellt eine leere Sprechblase. */
  constructor() {
    super(0, 0, WIDTH, HEIGHTS[0]);
    this.lines = [];
    this.delay = 0;
    this.timer = 0;
  }

  /**
   * Zeigt Text in der Sprechblase, auf Wunsch mit Verzögerung.
   * @param {string[]} lines - Die Zeilen, höchstens zwei.
   * @param {number} [delay] - Wartezeit in Sekunden, bevor die Blase erscheint.
   */
  say(lines, delay = 0) {
    this.img = BUBBLES.frames[lines.length - 1];
    this.height = HEIGHTS[lines.length - 1];
    this.lines = lines;
    this.delay = delay;
    this.timer = DURATION;
  }

  /**
   * Zählt erst die Verzögerung und dann die Anzeigezeit herunter.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    if (this.delay > 0) this.delay = Math.max(this.delay - delta, 0);
    else this.timer = Math.max(this.timer - delta, 0);
  }

  /**
   * Prüft, ob die Sprechblase gerade zu sehen ist.
   * @returns {boolean} `true` nach der Verzögerung, solange die Anzeigezeit
   *   läuft.
   */
  isVisible() {
    return this.delay === 0 && this.timer > 0;
  }

  /**
   * Setzt die Sprechblase an einen Punkt über dem Sprecher.
   * @param {number} x - X-Position der Spitze.
   * @param {number} y - Y-Position der Unterkante.
   * @param {boolean} toLeft - `true`, wenn die Blase nach links zeigt.
   */
  pointAt(x, y, toLeft) {
    this.facingLeft = toLeft;
    this.x = x;
    if (toLeft) this.x = x - WIDTH;
    this.y = y - this.height;
  }

  /**
   * Zeichnet die Sprechblase mit ihrem Text, wenn sie sichtbar ist.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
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
   * Schreibt eine Zeile mittig in die Sprechblase.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   * @param {number} i - Nummer der Zeile.
   */
  drawLine(ctx, i) {
    const width = ctx.measureText(this.lines[i]).width;
    const x = Math.round(this.x + (WIDTH - width) / 2);
    const y = Math.round(this.y + TEXT_Y + i * LINE_HEIGHT);
    ctx.fillText(this.lines[i], x, y);
  }
}
