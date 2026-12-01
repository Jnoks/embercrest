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
   * Erstellt eine Mücke, die an ihrem Platz in der Luft schwebt.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} centerY - Y-Position der Mitte.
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

  /** Setzt Anker, Hitbox und Blickrichtung. */
  setBody() {
    this.anchorX = 62;
    this.anchorY = 82;
    this.hitboxWidth = 36;
    this.hitboxHeight = 36;
    this.facingLeft = true;
  }

  /**
   * Merkt sich den Heimatplatz und setzt den Sturzflug zurück.
   * @param {number} centerX - X-Position des Heimatplatzes.
   */
  setFlight(centerX) {
    this.homeX = centerX;
    this.homeY = this.y;
    this.diveX = 0;
    this.diveY = 0;
    this.diving = false;
  }

  /**
   * Lädt alle Animationen der Mücke.
   * @returns {Object} Die Animationen, abgelegt unter ihrem Namen.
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
   * Stürzt auf die Figur, beginnt einen Sturzflug oder fliegt zurück.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  chase(delta) {
    if (this.diving) this.dive(delta);
    else if (this.canDive()) this.startDive();
    else this.flyHome(delta);
  }

  /**
   * Prüft, ob die Mücke einen Sturzflug beginnen kann.
   * @returns {boolean} `true`, wenn sie am Heimatplatz ist und die Figur unter
   *   sich sieht.
   */
  canDive() {
    const below = this.targetY > this.centerY();
    return below && this.isHome() && this.seesTarget() && !this.isOnCooldown();
  }

  /** Merkt sich das Ziel und beginnt den Sturzflug. */
  startDive() {
    this.diving = true;
    this.diveX = this.targetX;
    this.diveY = this.targetY + this.hitboxHeight / 2;
    this.facingLeft = this.diveX < this.centerX();
    this.setAnimation(this.animations.dive);
  }

  /**
   * Fliegt schnell zum Ziel und beendet dort den Sturzflug.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  dive(delta) {
    this.speed = DIVE_SPEED;
    this.flyTo(this.diveX, this.diveY, delta);
    if (this.isAt(this.diveX, this.diveY)) this.endDive();
  }

  /** Beendet den Sturzflug und startet die Pause. */
  endDive() {
    this.diving = false;
    this.cooldownTimer = DIVE_PAUSE;
  }

  /** Zuckt zurück und bricht den Sturzflug ab. */
  recoil() {
    super.recoil();
    this.endDive();
  }

  /**
   * Fliegt langsam zum Heimatplatz zurück.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  flyHome(delta) {
    this.speed = RETURN_SPEED;
    this.flyTo(this.homeX, this.homeY, delta);
    if (this.isHome()) this.setAnimation(this.animations.idle);
    else this.setAnimation(this.animations.fly);
  }

  /**
   * Prüft, ob die Mücke an ihrem Heimatplatz ist.
   * @returns {boolean} `true` am Heimatplatz.
   */
  isHome() {
    return this.isAt(this.homeX, this.homeY);
  }

  /**
   * Prüft, ob die Mücke einen Punkt erreicht hat.
   * @param {number} x - X-Position des Punkts.
   * @param {number} y - Y-Position des Punkts.
   * @returns {boolean} `true`, wenn sie weniger als einen Pixel entfernt ist.
   */
  isAt(x, y) {
    return Math.abs(this.centerX() - x) < 1 && Math.abs(this.y - y) < 1;
  }

  /**
   * Fliegt ein Stück in gerader Linie auf einen Punkt zu.
   * @param {number} x - X-Position des Ziels.
   * @param {number} y - Y-Position des Ziels.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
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

  /** Bleibt leer, die Mücke greift nur im Sturzflug an. */
  attack() {}

  /**
   * Prüft, ob die Mücke gerade stechen kann.
   * @returns {boolean} `true` im Sturzflug, solange sie lebt.
   */
  isHitting() {
    return this.diving && !this.isDead();
  }

  /**
   * Blendet die Mücke aus, sobald sie gestorben und verschwunden ist.
   * @returns {boolean} `false` nach der Death-Animation, sonst wie beim
   *   Blinken.
   */
  isVisible() {
    if (this.isGone()) return false;
    return super.isVisible();
  }
}
