import Menu from "./menu.js";
import Label, { TITLE_COLOR, SHADOW_COLOR } from "./label.js";

const CENTER_X = 480;
const DIM_COLOR = "rgba(0, 0, 0, 0.6)";

export default class Overlay extends Menu {
  /**
   * Erstellt ein Overlay mit Titel, Text und Knöpfen.
   * @param {string} title - Der Titel.
   * @param {string} message - Der Text unter dem Titel.
   * @param {string[]} choices - Schlüssel der Knöpfe.
   */
  constructor(title, message, choices) {
    super();
    this.title = new Label(title, CENTER_X, 222, 32, TITLE_COLOR, SHADOW_COLOR);
    this.message = new Label(message, CENTER_X, 262, 16, "white", SHADOW_COLOR);
    this.choices = choices;
    this.buttons = this.createButtons(290);
    this.select(0);
  }

  /**
   * Bleibt leer, weil sich im Overlay nichts bewegt.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {}

  /**
   * Dunkelt das Spiel ab und zeichnet Titel, Text und Knöpfe.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    ctx.fillStyle = DIM_COLOR;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    this.title.draw(ctx);
    this.message.draw(ctx);
    for (let i = 0; i < this.buttons.length; i++) this.buttons[i].draw(ctx);
  }
}
