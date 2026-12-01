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
   * Erstellt die Spielfigur mit Steuerung, Körpermaßen und Fähigkeiten.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Y-Position der Fußlinie.
   * @param {Object} keyboard - Die Eingaben von Tastatur und Touch.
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

  /** Setzt Anker und Hitbox der Figur. */
  setBody() {
    this.anchorY = 111;
    this.anchorX = 47;
    this.hitboxWidth = 30;
    this.hitboxHeight = 50;
  }

  /** Setzt Tempo, Sprung, Energie und Schadenswerte auf den Anfang. */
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
   * Verarbeitet Eingaben und aktualisiert Animation, Timer, Energie und Fall.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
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
   * Füllt die Energie langsam wieder auf.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  regenerate(delta) {
    const energy = this.energy + this.energyRegen * delta;
    this.energy = Math.min(energy, this.maxEnergy);
  }

  /** Wählt die Animation nach dem Zustand der Figur. */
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
   * Zählt die Timer herunter und setzt das Tempo, im Netz langsamer.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateTimers(delta) {
    super.updateTimers(delta);
    this.slowTimer = Math.max(this.slowTimer - delta, 0);
    this.speed = RUN_SPEED;
    if (this.isSlowed()) this.speed = SLOW_SPEED;
  }

  /**
   * Zieht Schaden ab, verrechnet mit Schwierigkeit und Rüstung, und spielt den
   * Ton.
   * @param {number} amount - Höhe des Schadens vor der Verrechnung.
   */
  takeDamage(amount) {
    const health = this.health;
    super.takeDamage(amount * this.damageFactor * this.armor);
    if (this.health === health) return;
    if (this.isDead()) sound.play("death");
    else sound.play("hurt");
  }

  /** Springt und spielt den Ton dazu. */
  jump() {
    if (!this.canJump()) return;
    super.jump();
    sound.play("jump");
  }

  /**
   * Verlangsamt die Figur für eine Zeit.
   * @param {number} time - Dauer in Sekunden.
   */
  slow(time) {
    this.slowTimer = time;
  }

  /**
   * Prüft, ob die Figur gerade verlangsamt ist.
   * @returns {boolean} `true`, solange der Timer läuft.
   */
  isSlowed() {
    return this.slowTimer > 0;
  }

  /**
   * Setzt die Eingaben in Drehen, Angriff, Sprung und Laufen um.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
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
   * Merkt sich die gewünschte Richtung und dreht die Figur, sobald kein Angriff
   * läuft.
   */
  turn() {
    if (this.keyboard.right) this.turnTo = "right";
    if (this.keyboard.left) this.turnTo = "left";
    if (this.isAttacking() || this.turnTo === null) return;
    this.facingLeft = this.turnTo === "left";
    this.turnTo = null;
  }

  /**
   * Wählt die Animation für die Luft.
   * @returns {Object} `flip` nach einem Luftsprung, sonst `jump`.
   */
  airAnimation() {
    if (this.airJumps < this.maxAirJumps) return this.animations.flip;
    return this.animations.jump;
  }

  /** Bleibt leer, jeder Held greift auf seine Art an. */
  attack() {}

  /**
   * Gibt an, ob die Figur einen Treffer blocken würde.
   * @param {number} x - X-Position, von der der Treffer kommt.
   * @returns {boolean} Immer `false`, nur der Knight kann blocken.
   */
  blocks(x) {
    return false;
  }

  /** Bleibt leer, nur der Knight führt einen Block aus. */
  block() {}

  /**
   * Gibt einen neuen Zauber heraus.
   * @returns {Object|null} Immer `null`, nur der Mage zaubert.
   */
  takeBolt() {
    return null;
  }

  /**
   * Meldet, ob gerade ein Schwerthieb trifft.
   * @returns {boolean} Immer `false`, nur der Knight hat ein Schwert.
   */
  takeSwing() {
    return false;
  }

  /**
   * Prüft, ob die Taste zum Sprechen gedrückt wurde.
   * @returns {boolean} `true`, wenn gesprochen werden soll.
   */
  wantsToTalk() {
    return this.keyboard.take("talk");
  }

  /**
   * Blendet die Figur aus, sobald sie gestorben und verschwunden ist.
   * @returns {boolean} `false` nach der Death-Animation, sonst wie beim
   *   Blinken.
   */
  isVisible() {
    if (this.isGone()) return false;
    return super.isVisible();
  }

  /**
   * Zeichnet die Figur mit ihrer Deckkraft und, wenn sie verlangsamt ist, das
   * Netz.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    if (this.isSlowed()) this.drawWeb(ctx);
    ctx.save();
    ctx.globalAlpha = this.alpha;
    super.draw(ctx);
    ctx.restore();
  }

  /**
   * Zeichnet das Netz an der Figur.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  drawWeb(ctx) {
    this.web.x = this.centerX() - WEB_SIZE / 2;
    this.web.y = this.y - WEB_HEIGHT;
    this.web.draw(ctx);
  }
}
