import MovableObject from "./movable-object.js";
import SpeechBubble from "../ui/speech-bubble.js";

const SHOUT_CHANCE = 0.25;
const CHAT_RANGE = 200;
const BUBBLE_GAP = 12;
const BUBBLE_SHIFT = 6;
const ALERT_RANGE = 960;
const RECOIL_TIME = 0.4;
const BAR_WIDTH = 32;
const BAR_HEIGHT = 4;
const BAR_GAP = 8;
const BAR_BACK = "rgba(0, 0, 0, 0.6)";
const BAR_COLOR = "#e0452f";

export default class Enemy extends MovableObject {
  /**
   * Erstellt einen Gegner mit Ziel, Angriff und Sprechblase.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Y-Position der Fußlinie.
   * @param {number} width - Breite des Bildes in Pixeln.
   * @param {number} height - Höhe des Bildes in Pixeln.
   */
  constructor(x, y, width, height) {
    super(x, y, width, height);
    this.damage = 10;
    this.invincibleDuration = 0;
    this.minX = -Infinity;
    this.maxX = Infinity;
    this.setTarget();
    this.setAttack();
    this.setSpeech();
  }

  /** Setzt Ziel und Sichtweite auf den Anfang. */
  setTarget() {
    this.targetX = 0;
    this.targetY = 0;
    this.targetHidden = false;
    this.sightRange = 0;
    this.stopDistance = 0;
  }

  /** Setzt die Werte für Nahkampf und Schüsse auf den Anfang. */
  setAttack() {
    this.pendingSpell = null;
    this.shotCooldown = 0;
    this.releaseFrame = 0;
    this.shotLoaded = false;
    this.hitFrame = 0;
    this.attackReach = 0;
    this.attackCooldown = 0;
  }

  /** Setzt Rufe, Begrüßung und Sprechblase auf den Anfang. */
  setSpeech() {
    this.lines = [];
    this.greetings = [];
    this.greeted = false;
    this.cry = "";
    this.bubble = new SpeechBubble();
  }

  /**
   * Begrenzt den Gegner auf seine Plattform.
   * @param {Object} zone - Linke und rechte Kante der Plattform.
   */
  setZone(zone) {
    this.minX = zone.left + this.hitboxWidth / 2;
    this.maxX = zone.right - this.hitboxWidth / 2;
  }

  /**
   * Wählt Animation und Verhalten nach dem Zustand des Gegners.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    this.updateTimers(delta);
    if (this.isDead()) {
      this.setAnimation(this.animations.death);
    } else if (this.isHurt()) {
      this.setAnimation(this.animations.hurt);
    } else if (this.isAttacking()) {
      this.setAnimation(this.animations.attack);
    } else {
      this.chase(delta);
    }
    this.animate(delta);
    this.releaseShot();
  }

  /**
   * Zählt die Timer herunter und aktualisiert die Sprechblase.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateTimers(delta) {
    super.updateTimers(delta);
    this.bubble.update(delta);
  }

  /**
   * Zieht Leben ab und macht den Gegner auf weite Sicht wachsam.
   * @param {number} amount - Höhe des Schadens.
   */
  takeDamage(amount) {
    super.takeDamage(amount);
    this.sightRange = ALERT_RANGE;
  }

  /** Bricht den Angriff ab und lässt den Gegner kurz zurückzucken. */
  recoil() {
    this.hurtTimer = RECOIL_TIME;
    this.attackTimer = 0;
  }

  /**
   * Prüft, ob die Figur in Sichtweite und nicht verdeckt ist.
   * @returns {boolean} `true`, wenn der Gegner die Figur sieht.
   */
  seesTarget() {
    if (this.targetHidden) return false;
    return Math.abs(this.targetX - this.centerX()) <= this.sightRange;
  }

  /**
   * Dreht den Gegner zur Figur und läuft auf sie zu.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  chase(delta) {
    const distance = this.targetX - this.centerX();
    if (this.seesTarget()) this.facingLeft = distance < 0;
    if (this.canWalk(distance)) this.walk(delta);
    else this.setAnimation(this.animations.idle);
  }

  /**
   * Prüft, ob der Gegner weiterlaufen darf.
   * @param {number} distance - Abstand zur Figur in Pixeln, nach links negativ.
   * @returns {boolean} `true`, wenn er die Figur sieht, nicht am Rand steht und
   *   noch zu weit weg ist.
   */
  canWalk(distance) {
    if (!this.seesTarget() || this.isAtEdge()) return false;
    return Math.abs(distance) >= this.stopDistance;
  }

  /**
   * Prüft, ob der Gegner am Rand seiner Plattform steht.
   * @returns {boolean} `true` am Rand in Blickrichtung.
   */
  isAtEdge() {
    if (this.facingLeft) return this.centerX() <= this.minX;
    return this.centerX() >= this.maxX;
  }

  /**
   * Läuft in Blickrichtung.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  walk(delta) {
    this.setAnimation(this.animations.walk);
    if (this.facingLeft) this.moveLeft(delta);
    else this.moveRight(delta);
  }

  /** Startet einen Angriff, wenn der Gegner bereit ist. */
  attack() {
    if (this.isOnCooldown() || this.isHurt() || this.isDead()) return;
    this.attackTimer = this.animations.attack.cycleDuration();
    this.cooldownTimer = this.attackCooldown;
    this.shout();
  }

  /** Ruft bei einem Angriff manchmal einen Spruch. */
  shout() {
    if (this.lines.length === 0 || Math.random() > SHOUT_CHANCE) return;
    this.bubble.say(this.pick(this.lines));
  }

  /**
   * Meldet einmal, dass der Gegner die Figur bemerkt hat.
   * @returns {boolean} `true` beim ersten Sichtkontakt, wenn er etwas zu sagen
   *   hat.
   */
  notices() {
    if (this.greeted || this.isDead() || !this.seesTarget()) return false;
    this.greeted = true;
    return this.greetings.length > 0;
  }

  /**
   * Prüft, ob dieser Gegner einem anderen antworten kann.
   * @param {Object} other - Der Gegner, der zuerst spricht.
   * @returns {boolean} `true`, wenn er in der Nähe auf gleicher Höhe steht und
   *   noch nichts gesagt hat.
   */
  canAnswer(other) {
    if (this.greeted || this.isDead()) return false;
    const distance = Math.abs(this.centerX() - other.centerX());
    const near = distance < CHAT_RANGE && this.y === other.y;
    return near && this.greetings.length > 0;
  }

  /** Sagt eine zufällige Begrüßung. */
  greet() {
    this.bubble.say(this.pick(this.greetings));
  }

  /**
   * Wählt zufällig einen Spruch aus.
   * @param {string[][]} lines - Die Sprüche zur Auswahl, jeder als Liste von
   *   Zeilen.
   * @returns {string[]} Die Zeilen des gewählten Spruchs.
   */
  pick(lines) {
    return lines[Math.floor(Math.random() * lines.length)];
  }

  /** Startet einen Schuss, der im passenden Frame losfliegt. */
  shoot() {
    this.attackTimer = this.animations.attack.cycleDuration();
    this.cooldownTimer = this.shotCooldown;
    this.shotLoaded = true;
  }

  /**
   * Prüft, ob die Attack-Animation das Frame für den Schuss erreicht hat.
   * @returns {boolean} `true` im Frame des Schusses.
   */
  isReleasing() {
    const attacking = this.currentAnimation === this.animations.attack;
    return attacking && this.frameIndex === this.releaseFrame;
  }

  /** Erstellt das geladene Projektil im passenden Frame. */
  releaseShot() {
    if (!this.shotLoaded || !this.isReleasing()) return;
    this.shotLoaded = false;
    this.pendingSpell = this.createShot();
  }

  /**
   * Erstellt das Projektil des Gegners.
   * @returns {Object|null} Immer `null`, nur Gegner mit Fernangriff
   *   überschreiben das.
   */
  createShot() {
    return null;
  }

  /**
   * Gibt das neue Projektil heraus und leert die Vormerkung.
   * @returns {Object|null} Das Projektil oder `null`.
   */
  takeSpell() {
    const spell = this.pendingSpell;
    this.pendingSpell = null;
    return spell;
  }

  /**
   * Prüft, ob der Angriff gerade im Treffer-Frame ist.
   * @returns {boolean} `true` im Treffer-Frame.
   */
  isHitting() {
    return (
      this.currentAnimation === this.animations.attack &&
      this.frameIndex === this.hitFrame
    );
  }

  /**
   * Berechnet die Box, die der Angriff erreicht.
   * @returns {Object} Die Hitbox, in Blickrichtung um die Reichweite
   *   verlängert.
   */
  attackBox() {
    const box = this.hitbox();
    if (this.facingLeft) box.left -= this.attackReach;
    else box.right += this.attackReach;
    return box;
  }

  /**
   * Zeichnet den Gegner, seinen Lebensbalken und seine Sprechblase.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    super.draw(ctx);
    if (this.isDead()) return;
    this.drawHealth(ctx);
    let x = this.centerX() + BUBBLE_SHIFT;
    if (!this.facingLeft) x = this.centerX() - BUBBLE_SHIFT;
    this.bubble.pointAt(x, this.hitbox().top - BUBBLE_GAP, !this.facingLeft);
    this.bubble.draw(ctx);
  }

  /**
   * Zeichnet den Lebensbalken, sobald Leben fehlt.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  drawHealth(ctx) {
    if (this.health === this.maxHealth) return;
    const x = Math.round(this.centerX() - BAR_WIDTH / 2);
    const y = this.hitbox().top - BAR_GAP;
    const width = (BAR_WIDTH * this.health) / this.maxHealth;
    ctx.fillStyle = BAR_BACK;
    ctx.fillRect(x - 1, y - 1, BAR_WIDTH + 2, BAR_HEIGHT + 2);
    ctx.fillStyle = BAR_COLOR;
    ctx.fillRect(x, y, width, BAR_HEIGHT);
  }

  /**
   * Zeichnet zum Testen zusätzlich die Box des Angriffs.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  drawHitbox(ctx) {
    super.drawHitbox(ctx);
    const box = this.attackBox();
    ctx.strokeStyle = "orange";
    ctx.strokeRect(
      box.left,
      box.top,
      box.right - box.left,
      box.bottom - box.top,
    );
  }
}
