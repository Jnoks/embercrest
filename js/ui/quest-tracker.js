import HudImage from "./hud-image.js";
import Label from "./label.js";

const PANEL = "./assets/images/hud/counter-panel.png";
const ICON = "./assets/images/hud/shard-icon.png";

export default class QuestTracker {
  /** Erstellt den Zähler für die Ember Shards oben rechts. */
  constructor() {
    this.panel = new HudImage(880, 8, 72, 24, PANEL);
    this.icon = new HudImage(887, 11, 16, 16, ICON);
    this.count = new Label("", 925, 20, 16, "white", "black");
    this.count.weight = "normal";
    this.visible = false;
  }

  /**
   * Übernimmt den Stand der Shards und blendet den Zähler ein.
   * @param {Object} quest - Die Quest mit dem Stand der Shards.
   */
  update(quest) {
    this.visible = quest.state === "running" || quest.shards > 0;
    this.count.text = `${quest.shards}/${quest.amount}`;
  }

  /**
   * Prüft, ob ein Punkt im Zähler liegt.
   * @param {number} x - X-Position des Punkts.
   * @param {number} y - Y-Position des Punkts.
   * @returns {boolean} `true`, wenn der Punkt im Zähler liegt.
   */
  contains(x, y) {
    return this.panel.contains(x, y);
  }

  /**
   * Zeichnet den Zähler, wenn er sichtbar ist.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    if (!this.visible) return;
    this.panel.draw(ctx);
    this.icon.draw(ctx);
    this.count.draw(ctx);
  }
}
