import Character from "./character.js";
import SpriteAnimation from "../sprite-animation.js";
import { sound } from "../sound.js";

const KNIGHT_PATH = "./assets/images/knight/";
const SWING_COOLDOWN = 0.8;
const HIT_FRAME = 1;
const SWORD_REACH = 44;
const BLOCK_COST = 20;
const BRACE_TIME = 0.2;
const RECOIL_SHIFT = 6;
const ONCE = { loop: false };
const DEATH = { loop: false, padding: 64 };

export default class Knight extends Character {
  /**
   * Creates the knight with sword, armour, stamina and its animations.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Y position of the foot line.
   * @param {Object} keyboard - The input from keyboard and touch.
   */
  constructor(x, y, keyboard) {
    super(x, y, keyboard);
    this.anchorY = 110;
    this.damage = 20;
    this.armor = 0.7;
    this.maxEnergy = 100;
    this.energy = this.maxEnergy;
    this.energyRegen = 10;
    this.struck = false;
    this.braceTimer = 0;
    this.animations = this.createAnimations();
    this.setAnimation(this.animations.idle);
  }

  /**
   * Loads all animations of the knight.
   * @returns {Object} The animations, stored under their names.
   */
  createAnimations() {
    const idle = { loopPause: 2 };
    return {
      idle: new SpriteAnimation(KNIGHT_PATH, "idle", 12, 0.2, idle),
      run: new SpriteAnimation(KNIGHT_PATH, "run", 8, 0.08),
      jump: new SpriteAnimation(KNIGHT_PATH, "jump", 7, 0.1),
      flip: new SpriteAnimation(KNIGHT_PATH, "flip", 6, 0.07, ONCE),
      hurt: new SpriteAnimation(KNIGHT_PATH, "hurt", 4, 0.1, ONCE),
      attack: new SpriteAnimation(KNIGHT_PATH, "attack", 4, 0.08, ONCE),
      block: new SpriteAnimation(KNIGHT_PATH, "block", 2, 0.06, ONCE),
      death: new SpriteAnimation(KNIGHT_PATH, "death", 10, 0.1, DEATH),
    };
  }

  /** Starts a sword swing when the cooldown has run out. */
  attack() {
    if (this.isOnCooldown()) return;
    this.cooldownTimer = SWING_COOLDOWN;
    this.attackTimer = this.animations.attack.cycleDuration();
    this.struck = false;
    sound.play("swing");
  }

  /**
   * Reports once per swing that the sword is hitting right now.
   * @returns {boolean} `true` in the hit frame, `false` after that.
   */
  takeSwing() {
    const swinging = this.currentAnimation === this.animations.attack;
    if (!swinging || this.frameIndex !== HIT_FRAME || this.struck) return false;
    this.struck = true;
    return true;
  }

  /**
   * Calculates the box the sword reaches.
   * @returns {Object} The hitbox, extended by the range in the facing
   *   direction.
   */
  attackBox() {
    const box = this.hitbox();
    if (this.facingLeft) box.left -= SWORD_REACH;
    else box.right += SWORD_REACH;
    return box;
  }

  /**
   * Allows only turning while blocking, otherwise the normal controls.
   * @param {number} delta - Time since the last frame in seconds.
   */
  handleInput(delta) {
    if (this.isBlocking()) this.turn();
    else super.handleInput(delta);
  }

  /** Shows the block animation while blocking, otherwise the normal choice. */
  chooseAnimation() {
    if (this.isBlocking()) this.setAnimation(this.animations.block);
    else super.chooseAnimation();
  }

  /**
   * Also counts down the timer for the recoil.
   * @param {number} delta - Time since the last frame in seconds.
   */
  updateTimers(delta) {
    super.updateTimers(delta);
    this.braceTimer = Math.max(this.braceTimer - delta, 0);
  }

  /**
   * Refills stamina only while the knight is not blocking.
   * @param {number} delta - Time since the last frame in seconds.
   */
  regenerate(delta) {
    if (!this.isBlocking()) super.regenerate(delta);
  }

  /**
   * Checks whether the knight is blocking right now.
   * @returns {boolean} `true` if the key is pressed, the stamina is enough and
   *   the knight stands on the ground, free to act.
   */
  isBlocking() {
    const busy = this.isAttacking() || this.isHurt() || this.isDead();
    const ready = this.onGround && this.energy >= BLOCK_COST;
    return this.keyboard.block && ready && !busy;
  }

  /**
   * Checks whether a hit from the front lands on the shield.
   * @param {number} x - X position the hit comes from.
   * @returns {boolean} `true` if the knight is blocking and the hit comes from
   *   the facing direction.
   */
  blocks(x) {
    const distance = x - this.centerX();
    const left = distance < 0;
    const outside = Math.abs(distance) > this.hitboxWidth / 2;
    return this.isBlocking() && left === this.facingLeft && outside;
  }

  /** Subtracts stamina for a blocked hit and starts the recoil. */
  block() {
    this.energy -= BLOCK_COST;
    this.braceTimer = BRACE_TIME;
  }

  /**
   * Checks whether the knight is absorbing a hit right now.
   * @returns {boolean} `true` shortly after a blocked hit.
   */
  isBracing() {
    return this.braceTimer > 0 && this.isBlocking();
  }

  /**
   * Calculates how far the knight slides back while absorbing a hit.
   * @returns {number} Offset in pixels against the facing direction.
   */
  recoilShift() {
    if (!this.isBracing()) return 0;
    const shift = (RECOIL_SHIFT * this.braceTimer) / BRACE_TIME;
    if (this.facingLeft) return shift;
    return -shift;
  }

  /**
   * Draws the knight shifted by the recoil.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   * @param {number} x - Left edge to draw at.
   */
  drawAt(ctx, x) {
    super.drawAt(ctx, x + this.recoilShift());
  }
}
