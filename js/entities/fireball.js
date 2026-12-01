import Projectile from "./projectile.js";
import { sound } from "../sound.js";
import SpriteAnimation from "../sprite-animation.js";

const FIREBALL_PATH = "./assets/images/fireball/";
const FIREBALL_SIZE = 256;
const BLAST_WIDTH = 110;
const BLAST_HEIGHT = 60;
const LAST_BLAST_FRAME = 2;
const FIREBALL_ANIMATIONS = {
  fly: new SpriteAnimation(FIREBALL_PATH, "fly", 3, 0.08),
  hit: new SpriteAnimation(FIREBALL_PATH, "hit", 7, 0.1, { loop: false }),
};

export default class Fireball extends Projectile {
  /**
   * Erstellt einen Feuerball des Bosses und spielt den Ton dazu.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} y - Y-Position der Unterkante der Hitbox.
   * @param {boolean} facingLeft - `true`, wenn er nach links fliegt.
   */
  constructor(centerX, y, facingLeft) {
    super(centerX, y, FIREBALL_SIZE, FIREBALL_SIZE, facingLeft);
    this.anchorY = 134;
    this.hitboxWidth = 40;
    this.hitboxHeight = 16;
    this.damage = 25;
    this.speed = 220;
    this.range = 900;
    this.animations = FIREBALL_ANIMATIONS;
    this.setAnimation(this.animations.fly);
    sound.play("fire");
  }

  /**
   * Lässt den Feuerball zerplatzen und vergrößert die Hitbox auf die Explosion.
   */
  explode() {
    super.explode();
    this.hitboxWidth = BLAST_WIDTH;
    this.hitboxHeight = BLAST_HEIGHT;
  }

  /**
   * Prüft, ob der Feuerball oder seine Explosion noch Schaden macht.
   * @returns {boolean} `true` im Flug und in den ersten Frames der Explosion.
   */
  isHitting() {
    if (this.isExploding()) return this.frameIndex <= LAST_BLAST_FRAME;
    return super.isHitting();
  }
}
