import HudImage from "./hud-image.js";
import Label from "./label.js";

const PANEL = "./assets/images/hud/counter-panel.png";
const ICON = "./assets/images/hud/shard-icon.png";

export default class QuestTracker {
  /** Creates the counter for the Ember Shards at the top right. */
  constructor() {
    this.panel = new HudImage(880, 8, 72, 24, PANEL);
    this.icon = new HudImage(887, 11, 16, 16, ICON);
    this.count = new Label("", 925, 20, 16, "white", "black");
    this.count.weight = "normal";
    this.visible = false;
  }

  /**
   * Reads the state of the shards and fades the counter in.
   * @param {Object} quest - The quest with the state of the shards.
   */
  update(quest) {
    this.visible = quest.state === "running" || quest.shards > 0;
    this.count.text = `${quest.shards}/${quest.amount}`;
  }

  /**
   * Checks whether a point lies inside the counter.
   * @param {number} x - X position of the point.
   * @param {number} y - Y position of the point.
   * @returns {boolean} `true` if the point lies inside the counter.
   */
  contains(x, y) {
    return this.panel.contains(x, y);
  }

  /**
   * Draws the counter if it is visible.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    if (!this.visible) return;
    this.panel.draw(ctx);
    this.icon.draw(ctx);
    this.count.draw(ctx);
  }
}
