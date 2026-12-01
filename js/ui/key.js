import HudImage from "./hud-image.js";
import Label from "./label.js";
import { IS_TOUCH } from "../device.js";

const KEY_PATH = "./assets/images/ui/key-";
const TOUCH_PATH = "./assets/images/ui/touch/";
const KEY_SIZE = 40;
const LETTER_SIZES = { 24: 16, 40: 24 };
const TOUCH_ICONS = {
  A: "left",
  D: "right",
  W: "jump",
  S: "block",
  E: "talk",
  Space: "attack",
  Esc: "menu",
};

export default class Key extends HudImage {
  /**
   * Erstellt eine Tasten-Kappe, am Touch-Gerät das Bild des passenden Knopfs.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Obere Kante in Pixeln.
   * @param {string} text - Beschriftung der Taste.
   * @param {number} [width] - Breite der Kappe.
   * @param {number} [height] - Höhe der Kappe.
   */
  constructor(x, y, text, width = KEY_SIZE, height = KEY_SIZE) {
    super(x, y, width, height, KEY_PATH + width + ".png");
    const centerX = x + width / 2;
    const centerY = y + height / 2;
    const size = LETTER_SIZES[height];
    this.label = new Label(text, centerX, centerY, size, "white", "black");
    this.label.weight = "normal";
    this.icon = this.createIcon(TOUCH_ICONS[text]);
  }

  /**
   * Erstellt am Touch-Gerät das Bild des passenden Touch-Knopfs.
   * @param {string} name - Name des Touch-Knopfs.
   * @returns {HudImage|null} Das Bild oder `null`, wenn es keinen passenden
   *   Knopf gibt.
   */
  createIcon(name) {
    if (!IS_TOUCH || !name) return null;
    const x = this.x + this.width - this.height;
    const path = TOUCH_PATH + name + ".png";
    return new HudImage(x, this.y, this.height, this.height, path);
  }

  /**
   * Zeichnet das Bild des Touch-Knopfs oder die Tasten-Kappe.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    if (this.icon) this.drawIcon(ctx);
    else this.drawKey(ctx);
  }

  /**
   * Zeichnet das Bild des Touch-Knopfs geglättet.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  drawIcon(ctx) {
    ctx.imageSmoothingEnabled = true;
    this.icon.draw(ctx);
    ctx.imageSmoothingEnabled = false;
  }

  /**
   * Zeichnet die Kappe mit ihrer Beschriftung.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  drawKey(ctx) {
    super.draw(ctx);
    this.label.draw(ctx);
  }
}
