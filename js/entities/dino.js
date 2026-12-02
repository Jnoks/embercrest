import Enemy from "./enemy.js";
import SpriteAnimation from "../sprite-animation.js";
import { SHOUTS } from "../data/story.js";

const DINO_PATH = "./assets/images/dino/";
const DINO_SIZE = 128;
const TURN_TIME = 0.7;

export default class Dino extends Enemy {
  /**
   * Creates a dino.
   * @param {number} centerX - X position of the centre.
   * @param {number} y - Y position of the foot line.
   */
  constructor(centerX, y) {
    super(centerX - 52, y, DINO_SIZE, DINO_SIZE);
    this.setBody();
    this.setStats();
    this.kind = "dino";
    this.greetings = SHOUTS.dino;
    this.cry = "dino";
    this.animations = this.createAnimations();
    this.setAnimation(this.animations.idle);
  }

  /** Sets anchor, hitbox and facing direction. */
  setBody() {
    this.anchorX = 52;
    this.anchorY = 87;
    this.hitboxWidth = 70;
    this.hitboxHeight = 40;
    this.facingLeft = true;
  }

  /** Sets health, speed, damage and ranges. */
  setStats() {
    this.maxHealth = 40;
    this.health = this.maxHealth;
    this.speed = 190;
    this.damage = 20;
    this.hitFrame = 2;
    this.attackReach = 36;
    this.sightRange = 512;
    this.stopDistance = 40;
    this.attackCooldown = 1.2;
    this.hurtDuration = 0.1;
    this.turnTimer = 0;
  }

  /**
   * Loads all animations of the dino.
   * @returns {Object} The animations, stored under their names.
   */
  createAnimations() {
    const once = { loop: false };
    return {
      idle: new SpriteAnimation(DINO_PATH, "idle", 4, 0.2),
      walk: new SpriteAnimation(DINO_PATH, "walk", 4, 0.08),
      attack: new SpriteAnimation(DINO_PATH, "attack", 5, 0.08, once),
      hurt: new SpriteAnimation(DINO_PATH, "hurt", 4, 0.08, once),
      death: new SpriteAnimation(DINO_PATH, "death", 6, 0.12, once),
    };
  }

  /**
   * First turns around slowly when the hero is behind the dino.
   * @param {number} delta - Time since the last frame in seconds.
   */
  chase(delta) {
    if (this.isBehind()) {
      this.turn(delta);
    } else {
      this.turnTimer = 0;
      super.chase(delta);
    }
  }

  /**
   * Checks whether the hero is behind the dino.
   * @returns {boolean} `true` if it sees the hero and faces the other way.
   */
  isBehind() {
    const left = this.targetX < this.centerX();
    return this.seesTarget() && left !== this.facingLeft;
  }

  /**
   * Waits a moment and then turns the dino around.
   * @param {number} delta - Time since the last frame in seconds.
   */
  turn(delta) {
    this.setAnimation(this.animations.idle);
    this.turnTimer += delta;
    if (this.turnTimer < TURN_TIME) return;
    this.turnTimer = 0;
    this.facingLeft = !this.facingLeft;
  }
}
