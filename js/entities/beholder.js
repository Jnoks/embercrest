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
   * Erstellt einen Beholder, der in der Luft schwebt.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} centerY - Y-Position der Mitte.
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

  /** Setzt Anker, Hitbox und Blickrichtung. */
  setBody() {
    this.anchorX = 50;
    this.anchorY = 87;
    this.hitboxWidth = 44;
    this.hitboxHeight = 50;
    this.facingLeft = true;
  }

  /**
   * Lädt alle Animationen des Beholder.
   * @returns {Object} Die Animationen, abgelegt unter ihrem Namen.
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
   * Dreht den Beholder zur Figur und schießt, statt sich zu bewegen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  chase(delta) {
    if (this.seesTarget()) this.facingLeft = this.targetX < this.centerX();
    if (this.seesTarget() && !this.isOnCooldown()) this.shoot();
    else this.setAnimation(this.animations.idle);
  }

  /**
   * Erstellt einen Feuerring am Auge, der auf die Figur zielt.
   * @returns {FireRing} Der Feuerring.
   */
  createShot() {
    let x = this.centerX() + EYE_REACH;
    if (this.facingLeft) x = this.centerX() - EYE_REACH;
    const y = this.centerY() + RING_HEIGHT;
    const ring = new FireRing(x, y, this.targetX < x);
    ring.aimAt(this.targetX, this.targetY + RING_HEIGHT);
    return ring;
  }

  /** Bleibt leer, der Beholder greift nur aus der Ferne an. */
  attack() {}

  /**
   * Meldet, dass der Beholder nie im Nahkampf trifft.
   * @returns {boolean} Immer `false`.
   */
  isHitting() {
    return false;
  }

  /**
   * Blendet den Beholder aus, sobald er gestorben und verschwunden ist.
   * @returns {boolean} `false` nach der Death-Animation, sonst wie beim
   *   Blinken.
   */
  isVisible() {
    if (this.isGone()) return false;
    return super.isVisible();
  }
}
