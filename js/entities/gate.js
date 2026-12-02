import MovableObject from "./movable-object.js";
import DrawableObject from "./drawable-object.js";
import Effect from "./effect.js";
import SpriteAnimation from "../sprite-animation.js";
import { sound } from "../sound.js";

const GATE_PATH = "./assets/images/forest/objects/";
const GATE_SIZE = 128;
const LOCK_WIDTH = 33;
const LOCK_HEIGHT = 37;
const LOCK_Y = 55;
const LOCK_HOP = 300;
const STAR_SIZE = 32;
const STAR = new SpriteAnimation(GATE_PATH, "star", 10, 0.06, { loop: false });

export default class Gate extends MovableObject {
  /**
   * Creates the gate with vines and lock.
   * @param {number} centerX - X position of the centre.
   * @param {number} y - Y position of the foot line.
   */
  constructor(centerX, y) {
    super(centerX - GATE_SIZE / 2, y, GATE_SIZE, GATE_SIZE);
    this.anchorY = 102;
    this.hitboxWidth = 20;
    this.hitboxHeight = 60;
    this.open = false;
    this.unlocked = false;
    this.pendingEffect = null;
    this.loadImage(GATE_PATH + "thorn-gate.png");
    this.vines = new DrawableObject(this.x, y, GATE_SIZE, GATE_SIZE);
    this.vines.anchorY = this.anchorY;
    this.vines.loadImage(GATE_PATH + "thorn-gate-vines.png");
    this.lock = this.createLock(centerX, y);
  }

  /**
   * Creates the lock in front of the gate.
   * @param {number} centerX - X position of the centre.
   * @param {number} y - Y position of the foot line of the gate.
   * @returns {MovableObject} The lock.
   */
  createLock(centerX, y) {
    const x = centerX - LOCK_WIDTH / 2;
    const lock = new MovableObject(x, y - LOCK_Y, LOCK_WIDTH, LOCK_HEIGHT);
    lock.loadImage(GATE_PATH + "gate-lock.png");
    return lock;
  }

  /**
   * Lets the unlocked lock fall down and then opens the gate.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    if (!this.unlocked || this.open) return;
    this.lock.applyGravity(delta);
    if (this.lock.y > this.y) this.open = true;
  }

  /** Unlocks the gate: the lock jumps off and a star flashes. */
  unlock() {
    const centerY = this.lock.y + LOCK_HEIGHT / 2;
    this.unlocked = true;
    this.lock.velocityY = -LOCK_HOP;
    this.pendingEffect = new Effect(this.centerX(), centerY, STAR_SIZE, STAR);
    sound.play("unlock");
  }

  /**
   * Hands out the new effect and clears the stored one.
   * @returns {Effect|null} The effect or `null`.
   */
  takeEffect() {
    const effect = this.pendingEffect;
    this.pendingEffect = null;
    return effect;
  }

  /**
   * Draws the gate and, as long as it is closed, vines and lock.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    super.draw(ctx);
    if (this.open) return;
    this.vines.draw(ctx);
    this.lock.draw(ctx);
  }
}
