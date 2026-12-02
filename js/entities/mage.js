import Character from "./character.js";
import SpriteAnimation from "../sprite-animation.js";
import Bolt from "./bolt.js";

const MAGE_PATH = "./assets/images/mage/";
const SPELL_COST = 20;
const CAST_COOLDOWN = 0.6;
const STAFF_REACH = 41;
const STAFF_HEIGHT = 19;
const RELEASE_FRAME = 4;
const ONCE = { loop: false };
const DEATH = { loop: false, padding: 64 };

export default class Mage extends Character {
  /**
   * Creates the mage with mana and its animations.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Y position of the foot line.
   * @param {Object} keyboard - The input from keyboard and touch.
   */
  constructor(x, y, keyboard) {
    super(x, y, keyboard);
    this.maxEnergy = 100;
    this.energy = this.maxEnergy;
    this.energyRegen = 10;
    this.pendingBolt = null;
    this.boltLoaded = false;
    this.animations = this.createAnimations();
    this.setAnimation(this.animations.idle);
  }

  /**
   * Loads all animations of the mage.
   * @returns {Object} The animations, stored under their names.
   */
  createAnimations() {
    return {
      idle: new SpriteAnimation(MAGE_PATH, "idle", 14, 0.2, { loopPause: 2 }),
      run: new SpriteAnimation(MAGE_PATH, "run", 8, 0.08),
      jump: new SpriteAnimation(MAGE_PATH, "jump", 7, 0.1),
      flip: new SpriteAnimation(MAGE_PATH, "flip", 6, 0.07, ONCE),
      hurt: new SpriteAnimation(MAGE_PATH, "hurt", 4, 0.1, ONCE),
      attack: new SpriteAnimation(MAGE_PATH, "attack", 7, 0.07, ONCE),
      death: new SpriteAnimation(MAGE_PATH, "death", 10, 0.1, DEATH),
    };
  }

  /**
   * Updates the hero and releases the bolt in the matching frame.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    super.update(delta);
    this.releaseBolt();
  }

  /** Starts a bolt when cooldown and mana allow it. */
  attack() {
    if (this.isOnCooldown() || this.energy < SPELL_COST) return;
    this.energy -= SPELL_COST;
    this.cooldownTimer = CAST_COOLDOWN;
    this.attackTimer = this.animations.attack.cycleDuration();
    this.boltLoaded = true;
  }

  /**
   * Checks whether the attack animation has reached the frame in which the bolt
   * flies off.
   * @returns {boolean} `true` in the frame of the staff swing.
   */
  isReleasing() {
    return (
      this.currentAnimation === this.animations.attack &&
      this.frameIndex === RELEASE_FRAME
    );
  }

  /** Creates the prepared bolt as soon as the staff swings. */
  releaseBolt() {
    if (!this.boltLoaded || !this.isReleasing()) return;
    this.pendingBolt = this.createBolt();
    this.boltLoaded = false;
  }

  /**
   * Creates a bolt at the tip of the staff.
   * @returns {Bolt} The bolt in the facing direction.
   */
  createBolt() {
    let reach = STAFF_REACH;
    if (this.facingLeft) reach = -STAFF_REACH;
    return new Bolt(
      this.centerX() + reach,
      this.y - STAFF_HEIGHT,
      this.facingLeft,
    );
  }

  /**
   * Hands out the new bolt and clears the stored one.
   * @returns {Bolt|null} The bolt or `null`.
   */
  takeBolt() {
    const bolt = this.pendingBolt;
    this.pendingBolt = null;
    return bolt;
  }
}
