import Enemy from "./enemy.js";
import SpriteAnimation from "../sprite-animation.js";
import { SHOUTS } from "../data/story.js";

const MOSQUITO_PATH = "./assets/images/mosquito/";
const MOSQUITO_SIZE = 128;
const DIVE_SPEED = 260;
const RETURN_SPEED = 110;
const DIVE_PAUSE = 1.5;

export default class Mosquito extends Enemy {
  /**
   * Creates a mosquito that hovers in its place in the air.
   * @param {number} centerX - X position of the centre.
   * @param {number} centerY - Y position of the centre.
   */
  constructor(centerX, centerY) {
    super(centerX - 62, centerY + 18, MOSQUITO_SIZE, MOSQUITO_SIZE);
    this.setBody();
    this.setFlight(centerX);
    this.maxHealth = 10;
    this.health = this.maxHealth;
    this.sightRange = 230;
    this.kind = "mosquito";
    this.greetings = SHOUTS.mosquito;
    this.cry = "mosquito";
    this.animations = this.createAnimations();
    this.setAnimation(this.animations.idle);
  }

  /** Sets anchor, hitbox and facing direction. */
  setBody() {
    this.anchorX = 62;
    this.anchorY = 82;
    this.hitboxWidth = 36;
    this.hitboxHeight = 36;
    this.facingLeft = true;
  }

  /**
   * Remembers the home spot and resets the dive.
   * @param {number} centerX - X position of the home spot.
   */
  setFlight(centerX) {
    this.homeX = centerX;
    this.homeY = this.y;
    this.diveX = 0;
    this.diveY = 0;
    this.diving = false;
  }

  /**
   * Loads all animations of the mosquito.
   * @returns {Object} The animations, stored under their names.
   */
  createAnimations() {
    const once = { loop: false };
    return {
      idle: new SpriteAnimation(MOSQUITO_PATH, "idle", 3, 0.08),
      fly: new SpriteAnimation(MOSQUITO_PATH, "fly", 3, 0.08),
      dive: new SpriteAnimation(MOSQUITO_PATH, "dive", 3, 0.08),
      hurt: new SpriteAnimation(MOSQUITO_PATH, "hurt", 3, 0.1, once),
      death: new SpriteAnimation(MOSQUITO_PATH, "death", 4, 0.12, once),
    };
  }

  /**
   * Keeps diving at the hero, begins a dive or flies back.
   * @param {number} delta - Time since the last frame in seconds.
   */
  chase(delta) {
    if (this.diving) this.dive(delta);
    else if (this.canDive()) this.startDive();
    else this.flyHome(delta);
  }

  /**
   * Checks whether the mosquito can begin a dive.
   * @returns {boolean} `true` if it is at its home spot and sees the hero below
   *   it.
   */
  canDive() {
    const below = this.targetY > this.centerY();
    return below && this.isHome() && this.seesTarget() && !this.isOnCooldown();
  }

  /** Remembers the target and begins the dive. */
  startDive() {
    this.diving = true;
    this.diveX = this.targetX;
    this.diveY = this.targetY + this.hitboxHeight / 2;
    this.facingLeft = this.diveX < this.centerX();
    this.setAnimation(this.animations.dive);
  }

  /**
   * Flies quickly to the target and ends the dive there.
   * @param {number} delta - Time since the last frame in seconds.
   */
  dive(delta) {
    this.speed = DIVE_SPEED;
    this.flyTo(this.diveX, this.diveY, delta);
    if (this.isAt(this.diveX, this.diveY)) this.endDive();
  }

  /** Ends the dive and starts the pause. */
  endDive() {
    this.diving = false;
    this.cooldownTimer = DIVE_PAUSE;
  }

  /** Flinches and cancels the dive. */
  recoil() {
    super.recoil();
    this.endDive();
  }

  /**
   * Flies slowly back to the home spot.
   * @param {number} delta - Time since the last frame in seconds.
   */
  flyHome(delta) {
    this.speed = RETURN_SPEED;
    this.flyTo(this.homeX, this.homeY, delta);
    if (this.isHome()) this.setAnimation(this.animations.idle);
    else this.setAnimation(this.animations.fly);
  }

  /**
   * Checks whether the mosquito is at its home spot.
   * @returns {boolean} `true` at the home spot.
   */
  isHome() {
    return this.isAt(this.homeX, this.homeY);
  }

  /**
   * Checks whether the mosquito has reached a point.
   * @param {number} x - X position of the point.
   * @param {number} y - Y position of the point.
   * @returns {boolean} `true` if it is less than one pixel away.
   */
  isAt(x, y) {
    return Math.abs(this.centerX() - x) < 1 && Math.abs(this.y - y) < 1;
  }

  /**
   * Flies a bit towards a point in a straight line.
   * @param {number} x - X position of the target.
   * @param {number} y - Y position of the target.
   * @param {number} delta - Time since the last frame in seconds.
   */
  flyTo(x, y, delta) {
    const distanceX = x - this.centerX();
    const distanceY = y - this.y;
    const distance = Math.hypot(distanceX, distanceY);
    if (distance === 0) return;
    const step = Math.min(this.speed * delta, distance);
    this.x += (distanceX / distance) * step;
    this.y += (distanceY / distance) * step;
  }

  /** Does nothing. The mosquito only attacks in a dive. */
  attack() {}

  /**
   * Checks whether the mosquito can sting right now.
   * @returns {boolean} `true` in a dive, as long as it is alive.
   */
  isHitting() {
    return this.diving && !this.isDead();
  }

  /**
   * Hides the mosquito once it has died and vanished.
   * @returns {boolean} `false` after the death animation, otherwise the same as
   *   for blinking.
   */
  isVisible() {
    if (this.isGone()) return false;
    return super.isVisible();
  }
}
