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
   * Creates a lightning strike that first warns and then hits.
   * @param {number} centerX - X position of the centre.
   * @param {number} y - Y position of the floor.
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
   * Counts down the warning time, lets the lightning strike and removes it at
   * the end.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    this.animate(delta);
    this.warnTimer = Math.max(this.warnTimer - delta, 0);
    if (this.warnTimer === 0 && !this.isStriking()) this.strike();
    if (this.isStriking() && this.isAnimationFinished()) this.done = true;
  }

  /** Starts the strike with thunder. */
  strike() {
    this.setAnimation(this.animations.strike);
    sound.play("thunder");
  }

  /**
   * Checks whether the lightning is striking right now.
   * @returns {boolean} `true` while the strike animation is running.
   */
  isStriking() {
    return this.currentAnimation === this.animations.strike;
  }

  /**
   * Checks whether the lightning deals damage right now.
   * @returns {boolean} `true` in the middle frames of the strike.
   */
  isHitting() {
    return (
      this.isStriking() &&
      this.frameIndex >= FIRST_HIT_FRAME &&
      this.frameIndex <= LAST_HIT_FRAME
    );
  }

  /** Does nothing. A lightning strike does not burst. */
  explode() {}
}
