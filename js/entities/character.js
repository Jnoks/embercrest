import MovableObject from "./movable-object.js";
import DrawableObject from "./drawable-object.js";
import { sound } from "../sound.js";

const RUN_SPEED = 150;
const SLOW_SPEED = 60;
const WEB_IMAGE = "./assets/images/web/fly/fly3.png";
const WEB_SIZE = 64;
const WEB_HEIGHT = 54;

export default class Character extends MovableObject {
  /**
   * Creates the hero with controls, body size and abilities.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Y position of the foot line.
   * @param {Object} keyboard - The input from keyboard and touch.
   */
  constructor(x, y, keyboard) {
    super(x, y, 128, 128);
    this.keyboard = keyboard;
    this.setBody();
    this.setPowers();
    this.alpha = 1;
    this.web = new DrawableObject(0, 0, WEB_SIZE, WEB_SIZE);
    this.web.loadImage(WEB_IMAGE);
  }

  /** Sets anchor and hitbox of the hero. */
  setBody() {
    this.anchorY = 111;
    this.anchorX = 47;
    this.hitboxWidth = 30;
    this.hitboxHeight = 50;
  }

  /** Resets speed, jump, energy and damage values to the start. */
  setPowers() {
    this.speed = RUN_SPEED;
    this.jumpSpeed = 700;
    this.maxAirJumps = 1;
    this.slowTimer = 0;
    this.turnTo = null;
    this.damageFactor = 1;
    this.armor = 1;
    this.maxEnergy = 0;
    this.energy = 0;
    this.energyRegen = 0;
  }

  /**
   * Handles input and updates animation, timers, energy and falling.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    this.handleInput(delta);
    this.chooseAnimation();
    this.updateTimers(delta);
    this.regenerate(delta);
    this.applyGravity(delta);
    this.animate(delta);
  }

  /**
   * Slowly refills the energy.
   * @param {number} delta - Time since the last frame in seconds.
   */
  regenerate(delta) {
    const energy = this.energy + this.energyRegen * delta;
    this.energy = Math.min(energy, this.maxEnergy);
  }

  /** Picks the animation by the state of the hero. */
  chooseAnimation() {
    const moving = this.keyboard.left || this.keyboard.right;
    if (this.isDead()) this.setAnimation(this.animations.death);
    else if (this.isHurt()) this.setAnimation(this.animations.hurt);
    else if (this.isAttacking()) this.setAnimation(this.animations.attack);
    else if (!this.onGround) this.setAnimation(this.airAnimation());
    else if (moving) this.setAnimation(this.animations.run);
    else this.setAnimation(this.animations.idle);
  }

  /**
   * Counts down the timers and sets the speed, slower in the web.
   * @param {number} delta - Time since the last frame in seconds.
   */
  updateTimers(delta) {
    super.updateTimers(delta);
    this.slowTimer = Math.max(this.slowTimer - delta, 0);
    this.speed = RUN_SPEED;
    if (this.isSlowed()) this.speed = SLOW_SPEED;
  }

  /**
   * Takes the damage, adjusted for difficulty and armour, and plays the sound.
   * @param {number} amount - Amount of damage before the adjustment.
   */
  takeDamage(amount) {
    const health = this.health;
    super.takeDamage(amount * this.damageFactor * this.armor);
    if (this.health === health) return;
    if (this.isDead()) sound.play("death");
    else sound.play("hurt");
  }

  /** Jumps and plays the sound for it. */
  jump() {
    if (!this.canJump()) return;
    super.jump();
    sound.play("jump");
  }

  /**
   * Slows the hero down for a while.
   * @param {number} time - Duration in seconds.
   */
  slow(time) {
    this.slowTimer = time;
  }

  /**
   * Checks whether the hero is slowed right now.
   * @returns {boolean} `true` while the timer is running.
   */
  isSlowed() {
    return this.slowTimer > 0;
  }

  /**
   * Turns the input into turning, attack, jump and walking.
   * @param {number} delta - Time since the last frame in seconds.
   */
  handleInput(delta) {
    if (this.isDead()) return;
    this.turn();
    if (this.isHurt()) return;
    if (this.keyboard.attack) this.attack();
    if (this.keyboard.take("jump")) this.jump();
    if (this.isAttacking()) return;
    if (this.keyboard.right) this.moveRight(delta);
    if (this.keyboard.left) this.moveLeft(delta);
  }

  /**
   * Remembers the wanted direction and turns the hero as soon as no attack is
   * running.
   */
  turn() {
    if (this.keyboard.right) this.turnTo = "right";
    if (this.keyboard.left) this.turnTo = "left";
    if (this.isAttacking() || this.turnTo === null) return;
    this.facingLeft = this.turnTo === "left";
    this.turnTo = null;
  }

  /**
   * Picks the animation for the air.
   * @returns {Object} `flip` after an air jump, otherwise `jump`.
   */
  airAnimation() {
    if (this.airJumps < this.maxAirJumps) return this.animations.flip;
    return this.animations.jump;
  }

  /** Does nothing. Every hero attacks in its own way. */
  attack() {}

  /**
   * Tells whether the hero would block a hit.
   * @param {number} x - X position the hit comes from.
   * @returns {boolean} Always `false`, only the knight can block.
   */
  blocks(x) {
    return false;
  }

  /** Does nothing. Only the knight carries out a block. */
  block() {}

  /**
   * Hands out a new bolt.
   * @returns {Object|null} Always `null`, only the mage casts.
   */
  takeBolt() {
    return null;
  }

  /**
   * Reports whether a sword swing is hitting right now.
   * @returns {boolean} Always `false`, only the knight has a sword.
   */
  takeSwing() {
    return false;
  }

  /**
   * Checks whether the key for talking was pressed.
   * @returns {boolean} `true` if the hero should talk.
   */
  wantsToTalk() {
    return this.keyboard.take("talk");
  }

  /**
   * Hides the hero once it has died and vanished.
   * @returns {boolean} `false` after the death animation, otherwise the same as
   *   for blinking.
   */
  isVisible() {
    if (this.isGone()) return false;
    return super.isVisible();
  }

  /**
   * Draws the hero with its opacity and, if it is slowed, the web.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    if (this.isSlowed()) this.drawWeb(ctx);
    ctx.save();
    ctx.globalAlpha = this.alpha;
    super.draw(ctx);
    ctx.restore();
  }

  /**
   * Draws the web on the hero.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  drawWeb(ctx) {
    this.web.x = this.centerX() - WEB_SIZE / 2;
    this.web.y = this.y - WEB_HEIGHT;
    this.web.draw(ctx);
  }
}
