import DrawableObject from "./drawable-object.js";

const GRAVITY = 2000;
const SHOW_HITBOX = false;
const HURT_DURATION = 0.4;
const INVINCIBLE_DURATION = 1;
const BLINK_INTERVAL = 0.1;

export default class MovableObject extends DrawableObject {
  /**
   * Erstellt ein Objekt mit Hitbox, Bewegung und Leben.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Y-Position der Fußlinie.
   * @param {number} width - Breite des Bildes in Pixeln.
   * @param {number} height - Höhe des Bildes in Pixeln.
   */
  constructor(x, y, width, height) {
    super(x, y, width, height);
    this.hitboxWidth = width;
    this.hitboxHeight = height;
    this.animations = {};
    this.setMotion();
    this.setHealth();
  }

  /** Setzt die Werte für Laufen und Springen auf den Anfang. */
  setMotion() {
    this.speed = 0;
    this.velocityY = 0;
    this.jumpSpeed = 0;
    this.maxAirJumps = 0;
    this.airJumps = 0;
    this.onGround = false;
  }

  /** Setzt Leben und alle Timer auf den Anfang. */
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
   * Bewegt das Objekt nach rechts.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  moveRight(delta) {
    this.x += this.speed * delta;
  }

  /**
   * Bewegt das Objekt nach links.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  moveLeft(delta) {
    this.x -= this.speed * delta;
  }

  /**
   * Lässt das Objekt mit der Schwerkraft fallen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  applyGravity(delta) {
    this.velocityY += GRAVITY * delta;
    this.y += this.velocityY * delta;
  }

  /**
   * Setzt das Objekt auf den Boden und füllt die Luftsprünge auf.
   * @param {number} groundY - Y-Position des Bodens.
   */
  land(groundY) {
    this.y = groundY;
    this.velocityY = 0;
    this.onGround = true;
    this.airJumps = this.maxAirJumps;
  }

  /**
   * Prüft, ob ein Sprung möglich ist.
   * @returns {boolean} `true` am Boden oder mit einem freien Luftsprung.
   */
  canJump() {
    return this.onGround || this.airJumps > 0;
  }

  /** Springt ab und verbraucht in der Luft einen Luftsprung. */
  jump() {
    if (!this.canJump()) return;
    if (!this.onGround) this.airJumps -= 1;
    this.onGround = false;
    this.velocityY = -this.jumpSpeed;
  }

  /**
   * Berechnet die Mitte der Figur.
   * @returns {number} X-Position der Mitte.
   */
  centerX() {
    return this.x + this.anchorX;
  }

  /**
   * Berechnet die Mitte der Hitbox.
   * @returns {number} Y-Position der Mitte.
   */
  centerY() {
    return this.y - this.hitboxHeight / 2;
  }

  /**
   * Berechnet die Hitbox um die Mitte der Figur.
   * @returns {Object} Die Box mit `left`, `right`, `top` und `bottom`.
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
   * Prüft, ob die Hitbox eine Box überlappt.
   * @param {Object} box - Die Box mit `left`, `right`, `top` und `bottom`.
   * @returns {boolean} `true` bei einer Überlappung.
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
   * Prüft, ob die Hitbox die eines anderen Objekts überlappt.
   * @param {Object} other - Das andere Objekt.
   * @returns {boolean} `true` bei einer Kollision.
   */
  isColliding(other) {
    return this.overlaps(other.hitbox());
  }

  /**
   * Zieht Leben ab und startet hitstun und invincibility.
   * @param {number} amount - Höhe des Schadens.
   */
  takeDamage(amount) {
    if (this.isInvincible() || this.isDead()) return;
    this.health = Math.max(this.health - amount, 0);
    this.hurtTimer = this.hurtDuration;
    this.invincibleTimer = this.invincibleDuration;
  }

  /**
   * Prüft, ob das Objekt geheilt werden kann.
   * @returns {boolean} `true`, wenn es lebt und Leben fehlt.
   */
  canHeal() {
    return !this.isDead() && this.health < this.maxHealth;
  }

  /**
   * Füllt Leben auf, höchstens bis zum Maximum.
   * @param {number} amount - Menge an Leben.
   */
  heal(amount) {
    this.health = Math.min(this.health + amount, this.maxHealth);
  }

  /**
   * Prüft, ob das Objekt gerade im hitstun ist.
   * @returns {boolean} `true`, solange der Timer läuft.
   */
  isHurt() {
    return this.hurtTimer > 0;
  }

  /**
   * Prüft, ob das Objekt gerade unverwundbar ist.
   * @returns {boolean} `true`, solange der Timer läuft.
   */
  isInvincible() {
    return this.invincibleTimer > 0;
  }

  /**
   * Prüft, ob das Leben aufgebraucht ist.
   * @returns {boolean} `true` bei 0 Leben.
   */
  isDead() {
    return this.health === 0;
  }

  /**
   * Prüft, ob die Death-Animation zu Ende ist.
   * @returns {boolean} `true`, wenn das Objekt gestorben und verschwunden ist.
   */
  isGone() {
    return (
      this.currentAnimation === this.animations.death &&
      this.isAnimationFinished()
    );
  }

  /**
   * Prüft, ob gerade ein Angriff läuft.
   * @returns {boolean} `true`, solange der Timer läuft.
   */
  isAttacking() {
    return this.attackTimer > 0;
  }

  /**
   * Prüft, ob der cooldown noch läuft.
   * @returns {boolean} `true`, solange kein neuer Angriff möglich ist.
   */
  isOnCooldown() {
    return this.cooldownTimer > 0;
  }

  /**
   * Lässt das Objekt blinken, solange es unverwundbar ist.
   * @returns {boolean} `false` in den dunklen Phasen des Blinkens.
   */
  isVisible() {
    if (!this.isInvincible() || this.isDead()) return true;
    return Math.floor(this.invincibleTimer / BLINK_INTERVAL) % 2 === 1;
  }

  /**
   * Zählt alle Timer herunter.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateTimers(delta) {
    this.hurtTimer = Math.max(this.hurtTimer - delta, 0);
    this.invincibleTimer = Math.max(this.invincibleTimer - delta, 0);
    this.attackTimer = Math.max(this.attackTimer - delta, 0);
    this.cooldownTimer = Math.max(this.cooldownTimer - delta, 0);
  }

  /**
   * Zeichnet das Objekt, wenn es sichtbar ist, und zum Testen die Hitbox.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    if (this.isVisible()) super.draw(ctx);
    if (SHOW_HITBOX) {
      this.drawHitbox(ctx);
    }
  }

  /**
   * Zeichnet die Hitbox als roten Rahmen.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  drawHitbox(ctx) {
    const box = this.hitbox();
    ctx.strokeStyle = "red";
    ctx.strokeRect(box.left, box.top, this.hitboxWidth, this.hitboxHeight);
  }
}
