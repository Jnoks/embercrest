import MovableObject from "./movable-object.js";

const FADE_TIME = 0.15;

export default class Projectile extends MovableObject {
  /**
   * Erstellt ein Projektil, das in eine Richtung fliegt.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} y - Y-Position der Unterkante der Hitbox.
   * @param {number} width - Breite des Bildes in Pixeln.
   * @param {number} height - Höhe des Bildes in Pixeln.
   * @param {boolean} facingLeft - `true`, wenn es nach links fliegt.
   */
  constructor(centerX, y, width, height, facingLeft) {
    super(centerX - width / 2, y, width, height);
    this.facingLeft = facingLeft;
    this.damage = 0;
    this.slowTime = 0;
    this.range = 0;
    this.distance = 0;
    this.alpha = 1;
    this.done = false;
  }

  /**
   * Lässt das Projektil fliegen, verblassen oder zerplatzen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    this.animate(delta);
    if (!this.isExploding()) this.fly(delta);
    if (this.isFading()) this.fade(delta);
    if (this.isExploding() && this.isAnimationFinished()) this.done = true;
  }

  /**
   * Bewegt das Projektil und zählt die geflogene Strecke.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  fly(delta) {
    if (this.facingLeft) this.moveLeft(delta);
    else this.moveRight(delta);
    this.y += this.velocityY * delta;
    this.distance += this.speed * delta;
  }

  /**
   * Prüft, ob das Projektil seine Reichweite überschritten hat.
   * @returns {boolean} `true`, wenn es verblasst.
   */
  isFading() {
    return this.distance > this.range && !this.isExploding();
  }

  /**
   * Lässt das Projektil verblassen und entfernt es am Ende.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  fade(delta) {
    this.alpha = Math.max(this.alpha - delta / FADE_TIME, 0);
    if (this.alpha === 0) this.done = true;
  }

  /**
   * Richtet die Flugbahn so aus, dass das Projektil einen Punkt trifft.
   * @param {number} x - X-Position des Ziels.
   * @param {number} y - Y-Position des Ziels.
   */
  aimAt(x, y) {
    const time = Math.abs(x - this.centerX()) / this.speed;
    this.velocityY = (y - this.y) / time;
  }

  /** Startet die Animation des Zerplatzens. */
  explode() {
    this.alpha = 1;
    this.setAnimation(this.animations.hit);
  }

  /**
   * Prüft, ob das Projektil gerade zerplatzt.
   * @returns {boolean} `true`, solange die Hit-Animation läuft.
   */
  isExploding() {
    return this.currentAnimation === this.animations.hit;
  }

  /**
   * Prüft, ob das Projektil noch Schaden machen kann.
   * @returns {boolean} `true`, solange es fliegt und nicht verblasst.
   */
  isHitting() {
    return !this.isExploding() && !this.isFading();
  }

  /**
   * Zeichnet das Projektil mit seiner Deckkraft.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    super.draw(ctx);
    ctx.restore();
  }
}
