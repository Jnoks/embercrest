import Enemy from "./enemy.js";
import SpriteAnimation from "../sprite-animation.js";
import Web from "./web.js";
import { SHOUTS } from "../data/story.js";

const SPIDER_PATH = "./assets/images/spider/";
const SPIDER_SIZE = 128;
const SPIT_HEIGHT = 40;
const MOUTH_REACH = 34;
const MOUTH_HEIGHT = 10;

export default class Spider extends Enemy {
  /**
   * Erstellt eine Spinne.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} y - Y-Position der Fußlinie.
   */
  constructor(centerX, y) {
    super(centerX - SPIDER_SIZE / 2, y, SPIDER_SIZE, SPIDER_SIZE);
    this.setBody();
    this.setStats();
    this.kind = "spider";
    this.greetings = SHOUTS.spider;
    this.cry = "spider";
    this.animations = this.createAnimations();
    this.setAnimation(this.animations.idle);
  }

  /** Setzt Anker, Hitbox und Blickrichtung. */
  setBody() {
    this.anchorY = 87;
    this.hitboxWidth = 50;
    this.hitboxHeight = 36;
    this.facingLeft = true;
  }

  /** Setzt Leben, Reichweiten und cooldowns. */
  setStats() {
    this.maxHealth = 20;
    this.health = this.maxHealth;
    this.hitFrame = 1;
    this.attackReach = 10;
    this.sightRange = 512;
    this.attackCooldown = 1.5;
    this.shotCooldown = 2.5;
    this.releaseFrame = 1;
  }

  /**
   * Lädt alle Animationen der Spinne.
   * @returns {Object} Die Animationen, abgelegt unter ihrem Namen.
   */
  createAnimations() {
    const once = { loop: false };
    return {
      idle: new SpriteAnimation(SPIDER_PATH, "idle", 4, 0.2),
      attack: new SpriteAnimation(SPIDER_PATH, "attack", 3, 0.12, once),
      hurt: new SpriteAnimation(SPIDER_PATH, "hurt", 3, 0.1, once),
      death: new SpriteAnimation(SPIDER_PATH, "death", 4, 0.15, once),
    };
  }

  /**
   * Dreht die Spinne zur Figur und spuckt ein Netz, statt zu laufen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  chase(delta) {
    if (this.seesTarget()) this.facingLeft = this.targetX < this.centerX();
    if (this.canSpit()) this.shoot();
    else this.setAnimation(this.animations.idle);
  }

  /**
   * Prüft, ob die Spinne ein Netz spucken kann.
   * @returns {boolean} `true`, wenn sie die Figur auf ihrer Höhe sieht und der
   *   cooldown um ist.
   */
  canSpit() {
    const level = Math.abs(this.targetY - this.centerY()) < SPIT_HEIGHT;
    return level && this.seesTarget() && !this.isOnCooldown();
  }

  /**
   * Erstellt ein Netz am Maul der Spinne.
   * @returns {Web} Das Netz in Blickrichtung.
   */
  createShot() {
    let x = this.centerX() + MOUTH_REACH;
    if (this.facingLeft) x = this.centerX() - MOUTH_REACH;
    return new Web(x, this.y - MOUTH_HEIGHT, this.facingLeft);
  }
}
