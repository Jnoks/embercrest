import HudImage from "./hud-image.js";
import StatusBar from "./status-bar.js";
import QuestTracker from "./quest-tracker.js";

const HUD_PATH = "./assets/images/hud/";
const ENERGY = {
  mage: { fill: "mana", label: "Mana" },
  knight: { fill: "stamina", label: "Stamina" },
};

export default class Hud {
  /**
   * Creates portrait, bars and counter for the chosen hero.
   * @param {string} hero - The hero: `mage` or `knight`.
   */
  constructor(hero) {
    const energy = ENERGY[hero];
    const frame = HUD_PATH + "small-bar.png";
    this.images = this.createImages(hero);
    this.healthBar = this.createBar(87, 12, 111, 12, "health", "HP");
    this.energyBar = this.createBar(86, 31, 87, 10, energy.fill, energy.label);
    this.bossBar = this.createBar(319, 36, 322, 16, "boss", "Boss");
    this.bossFrame = new HudImage(308, 30, 344, 28, HUD_PATH + "boss-bar.png");
    this.energyFrame = new HudImage(79, 27, 102, 18, frame);
    this.bossVisible = false;
    this.tracker = new QuestTracker();
  }

  /**
   * Creates the fixed images of the HUD.
   * @param {string} hero - The hero, decides the portrait.
   * @returns {HudImage[]} Background, portrait, frame and the frame of the
   *   health bar.
   */
  createImages(hero) {
    return [
      new HudImage(9, 10, 70, 66, HUD_PATH + "portrait-background.png"),
      new HudImage(12, 11, 64, 64, HUD_PATH + "portrait-" + hero + ".png"),
      new HudImage(8, 8, 72, 71, HUD_PATH + "portrait-frame.png"),
      new HudImage(79, 8, 127, 20, HUD_PATH + "health-bar.png"),
    ];
  }

  /**
   * Creates a bar with fill and label.
   * @param {number} x - Left edge of the fill.
   * @param {number} y - Top edge of the fill.
   * @param {number} width - Width of the full fill.
   * @param {number} height - Height of the fill.
   * @param {string} name - Name of the fill, start of the file name.
   * @param {string} label - Label inside the bar.
   * @returns {StatusBar} The finished bar.
   */
  createBar(x, y, width, height, name, label) {
    const path = HUD_PATH + name + "-fill.png";
    return new StatusBar(x, y, width, height, path, label);
  }

  /**
   * Transfers health, energy, boss and quest to the display.
   * @param {Object} character - The hero.
   * @param {Object} boss - The boss of the level.
   * @param {Object} quest - The quest with the state of the shards.
   */
  update(character, boss, quest) {
    this.healthBar.setValue(character.health, character.maxHealth);
    this.energyBar.setValue(character.energy, character.maxEnergy);
    this.bossBar.setValue(boss.health, boss.maxHealth);
    this.bossBar.name = boss.name;
    this.bossVisible = boss.seesTarget() && !boss.isDead();
    this.tracker.update(quest);
  }

  /**
   * Draws the HUD.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    for (let i = 0; i < this.images.length; i++) {
      this.images[i].draw(ctx);
    }
    this.healthBar.draw(ctx);
    this.energyFrame.draw(ctx);
    this.energyBar.draw(ctx);
    this.tracker.draw(ctx);
    if (this.bossVisible) {
      this.bossFrame.draw(ctx);
      this.bossBar.draw(ctx);
    }
  }
}
