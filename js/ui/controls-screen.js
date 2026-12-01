import Label from "./label.js";
import Key from "./key.js";
import { WINDOW } from "./text-box.js";
import { UI_TEXT } from "../data/story.js";
import { IS_TOUCH } from "../device.js";

const ROWS = [
  { keys: ["A", "D"], text: UI_TEXT.move },
  { keys: ["W"], text: UI_TEXT.jump },
  { keys: ["W", "W"], text: UI_TEXT.doubleJump },
  { keys: ["Space"], text: UI_TEXT.attack },
  { keys: ["S"], text: UI_TEXT.block },
  { keys: ["E"], text: UI_TEXT.talk },
  { keys: ["Q"], text: UI_TEXT.questLog },
  { keys: ["Esc"], text: UI_TEXT.pause },
  { keys: ["Enter"], text: UI_TEXT.confirm },
];
const KEYBOARD_ONLY = ["Q", "Enter"];
const TOUCH_ROWS = ROWS.filter((row) => !KEYBOARD_ONLY.includes(row.keys[0]));
const KEY_WIDTHS = { Space: 72, Enter: 72, Esc: 48 };
const ROWS_PER_COLUMN = 5;
const FIRST_X = 264;
const FIRST_Y = 162;
const COLUMN_STEP = 250;
const ROW_STEP = 50;
const KEY_SIZE = 24;
const KEY_GAP = 4;
const TEXT_X = 84;
const TEXT_COLOR = "#52402b";
const TITLE_COLOR = "#282c0c";
const LIGHT_COLOR = "#ffc300";
const DIM_COLOR = "rgba(0, 0, 0, 0.6)";

export default class ControlsScreen {
  /** Erstellt die Übersicht der Steuerung mit einer Zeile je Aktion. */
  constructor() {
    const title = UI_TEXT.controls;
    this.rows = ROWS;
    if (IS_TOUCH) this.rows = TOUCH_ROWS;
    this.parts = [
      new Label(title, 480, 80, 16, TITLE_COLOR, LIGHT_COLOR),
      new Key(432, 494, "Esc", 48, KEY_SIZE),
      new Label(UI_TEXT.closePage, 520, 506, 16, "white", "black"),
    ];
    for (let i = 0; i < this.rows.length; i++) this.addRow(this.rows[i], i);
  }

  /**
   * Legt die Tasten einer Zeile an.
   * @param {Object} row - Die Zeile mit `keys` und `text`.
   * @param {number} index - Stelle der Zeile, bestimmt Spalte und Höhe.
   */
  addRow(row, index) {
    let x = FIRST_X + Math.floor(index / ROWS_PER_COLUMN) * COLUMN_STEP;
    const y = FIRST_Y + (index % ROWS_PER_COLUMN) * ROW_STEP;
    for (let i = 0; i < row.keys.length; i++) {
      const width = this.keyWidth(row.keys[i]);
      this.parts.push(new Key(x, y, row.keys[i], width, KEY_SIZE));
      x += width + KEY_GAP;
    }
  }

  /**
   * Bestimmt die Breite einer Taste.
   * @param {string} key - Beschriftung der Taste.
   * @returns {number} Breite in Pixeln.
   */
  keyWidth(key) {
    if (IS_TOUCH) return KEY_SIZE;
    return KEY_WIDTHS[key] || KEY_SIZE;
  }

  /**
   * Bleibt leer, weil sich in der Übersicht nichts bewegt.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {}

  /**
   * Dunkelt das Spiel ab und zeichnet Fenster, Tasten und Texte.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    ctx.fillStyle = DIM_COLOR;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    for (let i = 0; i < WINDOW.length - 1; i++) WINDOW[i].draw(ctx);
    for (let i = 0; i < this.parts.length; i++) this.parts[i].draw(ctx);
    this.drawTexts(ctx);
  }

  /**
   * Schreibt neben jede Zeile, was die Tasten tun.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  drawTexts(ctx) {
    ctx.font = "16px Silkscreen, monospace";
    ctx.fillStyle = TEXT_COLOR;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    for (let i = 0; i < this.rows.length; i++) {
      const column = Math.floor(i / ROWS_PER_COLUMN);
      const x = FIRST_X + column * COLUMN_STEP + TEXT_X;
      const y = FIRST_Y + (i % ROWS_PER_COLUMN) * ROW_STEP + KEY_SIZE / 2;
      ctx.fillText(this.rows[i].text, x, y);
    }
  }
}
