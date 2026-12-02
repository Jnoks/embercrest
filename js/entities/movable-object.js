import DrawableObject from "./drawable-object.js";

const GRAVITY = 2000;
const SHOW_HITBOX = false;
const HURT_DURATION = 0.4;
const INVINCIBLE_DURATION = 1;
const BLINK_INTERVAL = 0.1;

export default class MovableObject extends DrawableObject {
  /**
   * Creates an object with hitbox, movement and health.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Y position of the foot line.
   * @param {number} width - Width of the image in pixels.
   * @param {number} height - Height of the image in pixels.
   */
  constructor(x, y, width, height) {
    super(x, y, width, height);
    this.hitboxWidth = width;
    this.hitboxHeight = height;
    this.animations = {};
    this.setMotion();
    this.setHealth();
  }

  /** Resets the values for walking and jumping to the start. */
  setMotion() {
    this.speed = 0;
    this.velocityY = 0;
    this.jumpSpeed = 0;
    this.maxAirJumps = 0;
    this.airJumps = 0;
    this.onGround = false;
  }

  /** Resets health and all timers to the start. */
  setHealth() {
    this.maxHealth = 100;
    this.health = this.maxHealth;
    this.hurtTimer = 0;
    this.invincibleTimer = 0;
    this.attackTimer = 0;
    this.cooldownTimer = 0;
    this.invincibleDuration = INVINCIBLE_DURATION;
    this.hurtDuration = HURT_DURATION;
  }

  /**
   * Moves the object to the right.
   * @param {number} delta - Time since the last frame in seconds.
   */
  moveRight(delta) {
    this.x += this.speed * delta;
  }

  /**
   * Moves the object to the left.
   * @param {number} delta - Time since the last frame in seconds.
   */
  moveLeft(delta) {
    this.x -= this.speed * delta;
  }

  /**
   * Lets the object fall with gravity.
   * @param {number} delta - Time since the last frame in seconds.
   */
  applyGravity(delta) {
    this.velocityY += GRAVITY * delta;
    this.y += this.velocityY * delta;
  }

  /**
   * Puts the object on the ground and refills the air jumps.
   * @param {number} groundY - Y position of the floor.
   */
  land(groundY) {
    this.y = groundY;
    this.velocityY = 0;
    this.onGround = true;
    this.airJumps = this.maxAirJumps;
  }

  /**
   * Checks whether a jump is possible.
   * @returns {boolean} `true` on the ground or with a free air jump.
   */
  canJump() {
    return this.onGround || this.airJumps > 0;
  }

  /** Jumps off and uses up an air jump while in the air. */
  jump() {
    if (!this.canJump()) return;
    if (!this.onGround) this.airJumps -= 1;
    this.onGround = false;
    this.velocityY = -this.jumpSpeed;
  }

  /**
   * Calculates the centre of the figure.
   * @returns {number} X position of the centre.
   */
  centerX() {
    return this.x + this.anchorX;
  }

  /**
   * Calculates the centre of the hitbox.
   * @returns {number} Y position of the centre.
   */
  centerY() {
    return this.y - this.hitboxHeight / 2;
  }

  /**
   * Calculates the hitbox around the centre of the figure.
   * @returns {Object} The box with `left`, `right`, `top` and `bottom`.
   */
  hitbox() {
    const centerX = this.centerX();
    return {
      left: centerX - this.hitboxWidth / 2,
      right: centerX + this.hitboxWidth / 2,
      top: this.y - this.hitboxHeight,
      bottom: this.y,
    };
  }

  /**
   * Checks whether the hitbox overlaps a box.
   * @param {Object} box - The box with `left`, `right`, `top` and `bottom`.
   * @returns {boolean} `true` on an overlap.
   */
  overlaps(box) {
    const a = this.hitbox();
    return (
      a.left < box.right &&
      a.right > box.left &&
      a.top < box.bottom &&
      a.bottom > box.top
    );
  }

  /**
   * Checks whether the hitbox overlaps that of another object.
   * @param {Object} other - The other object.
   * @returns {boolean} `true` on a collision.
   */
  isColliding(other) {
    return this.overlaps(other.hitbox());
  }

  /**
   * Subtracts health and starts hitstun and invincibility.
   * @param {number} amount - Amount of damage.
   */
  takeDamage(amount) {
    if (this.isInvincible() || this.isDead()) return;
    this.health = Math.max(this.health - amount, 0);
    this.hurtTimer = this.hurtDuration;
    this.invincibleTimer = this.invincibleDuration;
  }

  /**
   * Checks whether the object can be healed.
   * @returns {boolean} `true` if it is alive and health is missing.
   */
  canHeal() {
    return !this.isDead() && this.health < this.maxHealth;
  }

  /**
   * Refills health, at most up to the maximum.
   * @param {number} amount - Amount of health.
   */
  heal(amount) {
    this.health = Math.min(this.health + amount, this.maxHealth);
  }

  /**
   * Checks whether the object is in hitstun right now.
   * @returns {boolean} `true` while the timer is running.
   */
  isHurt() {
    return this.hurtTimer > 0;
  }

  /**
   * Checks whether the object is invincible right now.
   * @returns {boolean} `true` while the timer is running.
   */
  isInvincible() {
    return this.invincibleTimer > 0;
  }

  /**
   * Checks whether the health is used up.
   * @returns {boolean} `true` at 0 health.
   */
  isDead() {
    return this.health === 0;
  }

  /**
   * Checks whether the death animation has ended.
   * @returns {boolean} `true` if the object has died and vanished.
   */
  isGone() {
    return (
      this.currentAnimation === this.animations.death &&
      this.isAnimationFinished()
    );
  }

  /**
   * Checks whether an attack is running right now.
   * @returns {boolean} `true` while the timer is running.
   */
  isAttacking() {
    return this.attackTimer > 0;
  }

  /**
   * Checks whether the cooldown is still running.
   * @returns {boolean} `true` as long as no new attack is possible.
   */
  isOnCooldown() {
    return this.cooldownTimer > 0;
  }

  /**
   * Makes the object blink while it is invincible.
   * @returns {boolean} `false` in the dark phases of the blinking.
   */
  isVisible() {
    if (!this.isInvincible() || this.isDead()) return true;
    return Math.floor(this.invincibleTimer / BLINK_INTERVAL) % 2 === 1;
  }

  /**
   * Counts down all timers.
   * @param {number} delta - Time since the last frame in seconds.
   */
  updateTimers(delta) {
    this.hurtTimer = Math.max(this.hurtTimer - delta, 0);
    this.invincibleTimer = Math.max(this.invincibleTimer - delta, 0);
    this.attackTimer = Math.max(this.attackTimer - delta, 0);
    this.cooldownTimer = Math.max(this.cooldownTimer - delta, 0);
  }

  /**
   * Draws the object if it is visible and, for testing, the hitbox.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    if (this.isVisible()) super.draw(ctx);
    if (SHOW_HITBOX) {
      this.drawHitbox(ctx);
    }
  }

  /**
   * Draws the hitbox as a red frame.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  drawHitbox(ctx) {
    const box = this.hitbox();
    ctx.strokeStyle = "red";
    ctx.strokeRect(box.left, box.top, this.hitboxWidth, this.hitboxHeight);
  }
}
