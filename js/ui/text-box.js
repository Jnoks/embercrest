import HudImage from "./hud-image.js";
import Label from "./label.js";
import Key from "./key.js";
import { UI_TEXT } from "../data/story.js";
import { voice } from "../voice.js";
import { IS_TOUCH } from "../device.js";

const UI_PATH = "./assets/images/ui/";
const PORTRAIT_PATH = "./assets/images/hud/portrait-";
const CENTER_X = 480;
const LAYOUT = {
  centerX: 480,
  centerY: 262,
  width: 420,
  lineHeight: 34,
  font: "24px Silkscreen, monospace",
};
const TEXT_COLOR = "#52402b";
const TITLE_COLOR = "#282c0c";
const LIGHT_COLOR = "#ffc300";
const DIM_COLOR = "rgba(0, 0, 0, 0.6)";
const SPEED = 30;
const READ_TIME = 0.5;
const VOICE_DELAY = 0.25;
export const WINDOW = [
  new HudImage(201, 90, 559, 376, UI_PATH + "window-background.png"),
  new HudImage(187, 75, 587, 405, UI_PATH + "window-border.png"),
  new HudImage(295, 50, 370, 63, UI_PATH + "window-ribbon.png"),
  new HudImage(232, 120, 495, 310, UI_PATH + "parchment.png"),
  new HudImage(688, 395, 66, 66, UI_PATH + "play-button.png"),
];
const HINTS = [
  new Key(343, 494, "Space", 72, 24),
  new Label(UI_TEXT.nextPage, 449, 506, 16, "white", "black"),
  new Key(499, 494, "Esc", 48, 24),
  new Label(UI_TEXT.closePage, 586, 506, 16, "white", "black"),
];

export default class TextBox {
  /**
   * Erstellt ein Textfenster mit Titel und mehreren Seiten.
   * @param {string} title - Der Titel, zugleich Name des Sprechers.
   * @param {string[]} pages - Die Seiten des Textes.
   * @param {string} [portrait] - Pfad zum Porträt des Sprechers.
   */
  constructor(title, pages, portrait) {
    this.title = new Label(title, CENTER_X, 80, 16, TITLE_COLOR, LIGHT_COLOR);
    this.portrait = this.createPortrait(portrait, 198, 85);
    this.setLook();
    this.speaker = title;
    this.spoken = false;
    this.pages = pages;
    this.page = 0;
    this.shown = 0;
    this.time = 0;
    this.seen = false;
  }

  /** Setzt Fenster, Hinweise und Layout des großen Textfensters. */
  setLook() {
    this.window = WINDOW;
    this.hints = HINTS;
    if (IS_TOUCH) this.hints = [];
    this.layout = LAYOUT;
    this.dimColor = DIM_COLOR;
  }

  /**
   * Erstellt das Porträt mit Hintergrund und Rahmen.
   * @param {string} path - Pfad zum Porträt, kann fehlen.
   * @param {number} x - Linke Kante des Rahmens.
   * @param {number} y - Obere Kante des Rahmens.
   * @returns {HudImage[]} Die drei Bilder oder eine leere Liste ohne Porträt.
   */
  createPortrait(path, x, y) {
    if (!path) return [];
    return [
      new HudImage(x + 1, y + 2, 70, 66, PORTRAIT_PATH + "background.png"),
      new HudImage(x + 4, y + 3, 64, 64, path),
      new HudImage(x, y, 72, 71, PORTRAIT_PATH + "frame.png"),
    ];
  }

  /**
   * Lässt den Text Zeichen für Zeichen erscheinen und startet die
   * Sprachausgabe.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    const length = this.pages[this.page].length;
    this.shown = Math.min(this.shown + SPEED * delta, length);
    this.time += delta;
    if (!this.spoken && this.time > VOICE_DELAY) this.speak();
  }

  /** Lässt die aktuelle Seite sprechen. */
  speak() {
    this.spoken = true;
    voice.speak(this.pages[this.page], this.speaker);
  }

  /** Setzt das Textfenster auf die erste Seite zurück. */
  restart() {
    this.page = 0;
    this.shown = 0;
    this.time = 0;
    this.spoken = false;
    voice.stop();
  }

  /**
   * Prüft, ob alle Seiten gelesen sind.
   * @returns {boolean} `true` nach der letzten Seite.
   */
  isDone() {
    return this.page === this.pages.length;
  }

  /**
   * Zeigt erst den ganzen Text der Seite und beim nächsten Mal die nächste
   * Seite.
   */
  next() {
    if (this.time < READ_TIME) return;
    const length = this.pages[this.page].length;
    if (this.shown < length) {
      this.shown = length;
      return;
    }
    this.page += 1;
    this.shown = 0;
    this.time = 0;
    this.spoken = false;
    voice.stop();
  }

  /**
   * Zeichnet Fenster, Porträt, Hinweise, Titel und Text.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    ctx.fillStyle = this.dimColor;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    this.drawParts(ctx, this.window);
    this.drawParts(ctx, this.portrait);
    this.drawParts(ctx, this.hints);
    this.title.draw(ctx);
    this.drawText(ctx);
  }

  /**
   * Zeichnet alle Teile einer Liste.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   * @param {Object[]} parts - Teile mit einer Methode `draw`.
   */
  drawParts(ctx, parts) {
    for (let i = 0; i < parts.length; i++) {
      parts[i].draw(ctx);
    }
  }

  /**
   * Zeichnet die sichtbaren Zeichen der Seite, jede Zeile zentriert.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  drawText(ctx) {
    const layout = this.layout;
    ctx.font = layout.font;
    ctx.fillStyle = TEXT_COLOR;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    const lines = this.wrap(ctx, this.pages[this.page]);
    const top = layout.centerY - ((lines.length - 1) * layout.lineHeight) / 2;
    let remaining = Math.floor(this.shown);
    for (let i = 0; i < lines.length && remaining > 0; i++) {
      this.drawLine(ctx, lines[i].slice(0, remaining), lines[i], top, i);
      remaining -= lines[i].length + 1;
    }
  }

  /**
   * Zeichnet eine Zeile dort, wo die ganze Zeile zentriert stehen würde.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   * @param {string} text - Der sichtbare Teil der Zeile.
   * @param {string} line - Die ganze Zeile, bestimmt die Position.
   * @param {number} top - Y-Position der ersten Zeile.
   * @param {number} i - Nummer der Zeile.
   */
  drawLine(ctx, text, line, top, i) {
    const width = ctx.measureText(line).width;
    const x = Math.round(this.layout.centerX - width / 2);
    ctx.fillText(text, x, top + i * this.layout.lineHeight);
  }

  /**
   * Bricht einen Text in Zeilen um, die in das Fenster passen.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   * @param {string} text - Der Text einer Seite.
   * @returns {string[]} Die Zeilen.
   */
  wrap(ctx, text) {
    const words = text.split(" ");
    const lines = [words[0]];
    for (let i = 1; i < words.length; i++) {
      const last = lines.length - 1;
      const longer = lines[last] + " " + words[i];
      const tooLong = ctx.measureText(longer).width > this.layout.width;
      if (tooLong) lines.push(words[i]);
      else lines[last] = longer;
    }
    return lines;
  }
}
