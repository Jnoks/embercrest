import Goblin from "./goblin.js";
import { SHOUTS } from "../data/story.js";

const CHIEF_PATH = "./assets/images/goblin-chief/";

export default class GoblinChief extends Goblin {
  /**
   * Creates the goblin chief, a stronger goblin.
   * @param {number} centerX - X position of the centre.
   * @param {number} y - Y position of the foot line.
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
