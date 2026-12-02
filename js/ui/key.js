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
   * Creates a keycap, on a touch device the image of the matching button.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Top edge in pixels.
   * @param {string} text - Label of the key.
   * @param {number} [width] - Width of the keycap.
   * @param {number} [height] - Height of the keycap.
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
   * Creates the image of the matching touch button on a touch device.
   * @param {string} name - Name of the touch button.
   * @returns {HudImage|null} The image, or `null` if there is no matching
   *   button.
   */
  createIcon(name) {
    if (!IS_TOUCH || !name) return null;
    const x = this.x + this.width - this.height;
    const path = TOUCH_PATH + name + ".png";
    return new HudImage(x, this.y, this.height, this.height, path);
  }

  /**
   * Draws the image of the touch button or the keycap.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    if (this.icon) this.drawIcon(ctx);
    else this.drawKey(ctx);
  }

  /**
   * Draws the image of the touch button smoothed.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  drawIcon(ctx) {
    ctx.imageSmoothingEnabled = true;
    this.icon.draw(ctx);
    ctx.imageSmoothingEnabled = false;
  }

  /**
   * Draws the keycap with its label.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  drawKey(ctx) {
    super.draw(ctx);
    this.label.draw(ctx);
  }
}
