import MovableObject from "./movable-object.js";
import SpriteAnimation from "../sprite-animation.js";
import { sound } from "../sound.js";

const LIGHTNING_PATH = "./assets/images/lightning/";
const LIGHTNING_SIZE = 512;
const WARN_DURATION = 0.7;
const FIRST_HIT_FRAME = 2;
const LAST_HIT_FRAME = 4;
const LIGHTNING_ANIMATIONS = {
  warn: new SpriteAnimation(LIGHTNING_PATH, "warn", 2, 0.1),
  strike: new SpriteAnimation(LIGHTNING_PATH, "strike", 9, 0.08, {
    loop: false,
  }),
};

export default class Lightning extends MovableObject {
  /**
   * Erstellt einen Blitz, der erst warnt und dann einschlägt.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} y - Y-Position des Bodens.
   */
  constructor(centerX, y) {
    super(0, y, LIGHTNING_SIZE, LIGHTNING_SIZE);
    this.anchorX = 251;
    this.anchorY = 452;
    this.x = centerX - this.anchorX;
    this.hitboxWidth = 70;
    this.hitboxHeight = 380;
    this.damage = 20;
    this.warnTimer = WARN_DURATION;
    this.done = false;
    this.animations = LIGHTNING_ANIMATIONS;
    this.setAnimation(this.animations.warn);
  }

  /**
   * Zählt die Warnzeit herunter, lässt den Blitz einschlagen und entfernt ihn
   * am Ende.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    this.animate(delta);
    this.warnTimer = Math.max(this.warnTimer - delta, 0);
    if (this.warnTimer === 0 && !this.isStriking()) this.strike();
    if (this.isStriking() && this.isAnimationFinished()) this.done = true;
  }

  /** Startet den Einschlag mit Donner. */
  strike() {
    this.setAnimation(this.animations.strike);
    sound.play("thunder");
  }

  /**
   * Prüft, ob der Blitz gerade einschlägt.
   * @returns {boolean} `true`, solange die Strike-Animation läuft.
   */
  isStriking() {
    return this.currentAnimation === this.animations.strike;
  }

  /**
   * Prüft, ob der Blitz gerade Schaden macht.
   * @returns {boolean} `true` in den mittleren Frames des Einschlags.
   */
  isHitting() {
    return (
      this.isStriking() &&
      this.frameIndex >= FIRST_HIT_FRAME &&
      this.frameIndex <= LAST_HIT_FRAME
    );
  }

  /** Bleibt leer, ein Blitz zerplatzt nicht. */
  explode() {}
}
