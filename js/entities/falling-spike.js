import Trap from "./trap.js";
import SpriteAnimation from "../sprite-animation.js";
import { sound } from "../sound.js";

const SPIKE_PATH = "./assets/images/rock-spike/";
const SPIKE_SIZE = 128;
const HANG_HEIGHT = 43;
const TRIGGER_RANGE = 120;
const SHAKE_TIME = 0.35;
const SHAKE = 2;
const SPIKE_ANIMATIONS = {
  hang: new SpriteAnimation(SPIKE_PATH, "hang", 1, 0),
  break: new SpriteAnimation(SPIKE_PATH, "break", 7, 0.07, { loop: false }),
};

export default class FallingSpike extends Trap {
  /**
   * Erstellt einen Felsdorn, der an der Decke hängt.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} top - Y-Position der Decke.
   * @param {number} floor - Y-Position des Bodens, auf dem er zerbricht.
   */
  constructor(centerX, top, floor) {
    super(centerX - SPIKE_SIZE / 2, top + HANG_HEIGHT, SPIKE_SIZE, SPIKE_SIZE);
    this.anchorY = 94;
    this.hitboxWidth = 16;
    this.hitboxHeight = 50;
    this.damage = 20;
    this.homeX = this.x;
    this.floor = floor;
    this.loose = false;
    this.shakeTimer = SHAKE_TIME;
    this.animations = SPIKE_ANIMATIONS;
    this.setAnimation(this.animations.hang);
  }

  /**
   * Lässt den Felsdorn wackeln, fallen oder zerbrechen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    if (this.isBroken()) this.crumble(delta);
    else if (this.shakeTimer === 0) this.fall(delta);
    else if (this.loose || this.isTriggered()) this.shake(delta);
  }

  /**
   * Prüft, ob die Figur unter dem Felsdorn in Reichweite steht.
   * @returns {boolean} `true`, wenn sie nah genug darunter ist.
   */
  isTriggered() {
    const distance = Math.abs(this.targetX - this.centerX());
    const below = this.targetY > this.y && this.targetY <= this.floor;
    return below && distance < TRIGGER_RANGE;
  }

  /**
   * Lässt den Felsdorn kurz wackeln, bevor er fällt.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  shake(delta) {
    if (!this.loose) sound.play("crack");
    this.loose = true;
    this.shakeTimer = Math.max(this.shakeTimer - delta, 0);
    this.x = this.homeX + Math.round((Math.random() * 2 - 1) * SHAKE);
  }

  /**
   * Lässt den Felsdorn fallen und am Boden zerbrechen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  fall(delta) {
    this.x = this.homeX;
    this.applyGravity(delta);
    if (this.y < this.floor) return;
    this.y = this.floor;
    this.velocityY = 0;
    this.setAnimation(this.animations.break);
    sound.play("break");
  }

  /**
   * Spielt das Zerbrechen ab und entfernt den Felsdorn am Ende.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  crumble(delta) {
    this.animate(delta);
    this.done = this.isAnimationFinished();
  }

  /**
   * Prüft, ob der Felsdorn schon am Boden zerbricht.
   * @returns {boolean} `true`, solange die Break-Animation läuft.
   */
  isBroken() {
    return this.currentAnimation === this.animations.break;
  }

  /**
   * Prüft, ob der Felsdorn gerade fällt.
   * @returns {boolean} `true`, solange er nach unten fällt.
   */
  isHitting() {
    return this.velocityY > 0;
  }
}
