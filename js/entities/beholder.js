import Enemy from "./enemy.js";
import SpriteAnimation from "../sprite-animation.js";
import FireRing from "./fire-ring.js";
import { SHOUTS } from "../data/story.js";

const BEHOLDER_PATH = "./assets/images/beholder/";
const BEHOLDER_SIZE = 128;
const EYE_REACH = 24;
const RING_HEIGHT = 14;

export default class Beholder extends Enemy {
  /**
   * Creates a beholder that hovers in the air.
   * @param {number} centerX - X position of the centre.
   * @param {number} centerY - Y position of the centre.
   */
  constructor(centerX, centerY) {
    super(centerX - 50, centerY + 25, BEHOLDER_SIZE, BEHOLDER_SIZE);
    this.setBody();
    this.maxHealth = 40;
    this.health = this.maxHealth;
    this.sightRange = 576;
    this.shotCooldown = 2.5;
    this.releaseFrame = 1;
    this.kind = "beholder";
    this.greetings = SHOUTS.beholder;
    this.cry = "beholder";
    this.animations = this.createAnimations();
    this.setAnimation(this.animations.idle);
  }

  /** Sets anchor, hitbox and facing direction. */
  setBody() {
    this.anchorX = 50;
    this.anchorY = 87;
    this.hitboxWidth = 44;
    this.hitboxHeight = 50;
    this.facingLeft = true;
  }

  /**
   * Loads all animations of the beholder.
   * @returns {Object} The animations, stored under their names.
   */
  createAnimations() {
    const once = { loop: false };
    return {
      idle: new SpriteAnimation(BEHOLDER_PATH, "idle", 4, 0.2),
      attack: new SpriteAnimation(BEHOLDER_PATH, "attack", 4, 0.12, once),
      hurt: new SpriteAnimation(BEHOLDER_PATH, "hurt", 5, 0.08, once),
      death: new SpriteAnimation(BEHOLDER_PATH, "death", 5, 0.12, once),
    };
  }

  /**
   * Turns the beholder towards the hero and shoots instead of moving.
   * @param {number} delta - Time since the last frame in seconds.
   */
  chase(delta) {
    if (this.seesTarget()) this.facingLeft = this.targetX < this.centerX();
    if (this.seesTarget() && !this.isOnCooldown()) this.shoot();
    else this.setAnimation(this.animations.idle);
  }

  /**
   * Creates a fire ring at the eye that aims at the hero.
   * @returns {FireRing} The fire ring.
   */
  createShot() {
    let x = this.centerX() + EYE_REACH;
    if (this.facingLeft) x = this.centerX() - EYE_REACH;
    const y = this.centerY() + RING_HEIGHT;
    const ring = new FireRing(x, y, this.targetX < x);
    ring.aimAt(this.targetX, this.targetY + RING_HEIGHT);
    return ring;
  }

  /** Does nothing. The beholder only attacks from a distance. */
  attack() {}

  /**
   * Reports that the beholder never hits in close combat.
   * @returns {boolean} Always `false`.
   */
  isHitting() {
    return false;
  }

  /**
   * Hides the beholder once it has died and vanished.
   * @returns {boolean} `false` after the death animation, otherwise the same as
   *   for blinking.
   */
  isVisible() {
    if (this.isGone()) return false;
    return super.isVisible();
  }
}
