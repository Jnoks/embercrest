import Goblin from "./goblin.js";
import { SHOUTS } from "../data/story.js";

const CHIEF_PATH = "./assets/images/goblin-chief/";

export default class GoblinChief extends Goblin {
  /**
   * Erstellt den Goblin-Anführer, einen stärkeren Goblin.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} y - Y-Position der Fußlinie.
   */
  constructor(centerX, y) {
    super(centerX, y, CHIEF_PATH);
    this.maxHealth = 70;
    this.health = this.maxHealth;
    this.damage = 20;
    this.speed = 100;
    this.kind = "chief";
    this.greetings = SHOUTS.chief;
    this.cry = "chief";
  }
}
