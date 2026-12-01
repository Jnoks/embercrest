import Character from "./character.js";
import SpriteAnimation from "../sprite-animation.js";
import { sound } from "../sound.js";

const KNIGHT_PATH = "./assets/images/knight/";
const SWING_COOLDOWN = 0.8;
const HIT_FRAME = 1;
const SWORD_REACH = 44;
const BLOCK_COST = 20;
const BRACE_TIME = 0.2;
const RECOIL_SHIFT = 6;
const ONCE = { loop: false };
const DEATH = { loop: false, padding: 64 };

export default class Knight extends Character {
  /**
   * Erstellt den Knight mit Schwert, Rüstung, Stamina und seinen Animationen.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Y-Position der Fußlinie.
   * @param {Object} keyboard - Die Eingaben von Tastatur und Touch.
   */
  constructor(x, y, keyboard) {
    super(x, y, keyboard);
    this.anchorY = 110;
    this.damage = 20;
    this.armor = 0.7;
    this.maxEnergy = 100;
    this.energy = this.maxEnergy;
    this.energyRegen = 10;
    this.struck = false;
    this.braceTimer = 0;
    this.animations = this.createAnimations();
    this.setAnimation(this.animations.idle);
  }

  /**
   * Lädt alle Animationen des Knight.
   * @returns {Object} Die Animationen, abgelegt unter ihrem Namen.
   */
  createAnimations() {
    const idle = { loopPause: 2 };
    return {
      idle: new SpriteAnimation(KNIGHT_PATH, "idle", 12, 0.2, idle),
      run: new SpriteAnimation(KNIGHT_PATH, "run", 8, 0.08),
      jump: new SpriteAnimation(KNIGHT_PATH, "jump", 7, 0.1),
      flip: new SpriteAnimation(KNIGHT_PATH, "flip", 6, 0.07, ONCE),
      hurt: new SpriteAnimation(KNIGHT_PATH, "hurt", 4, 0.1, ONCE),
      attack: new SpriteAnimation(KNIGHT_PATH, "attack", 4, 0.08, ONCE),
      block: new SpriteAnimation(KNIGHT_PATH, "block", 2, 0.06, ONCE),
      death: new SpriteAnimation(KNIGHT_PATH, "death", 10, 0.1, DEATH),
    };
  }

  /** Startet einen Schwerthieb, wenn der cooldown abgelaufen ist. */
  attack() {
    if (this.isOnCooldown()) return;
    this.cooldownTimer = SWING_COOLDOWN;
    this.attackTimer = this.animations.attack.cycleDuration();
    this.struck = false;
    sound.play("swing");
  }

  /**
   * Meldet einmal pro Hieb, dass das Schwert gerade trifft.
   * @returns {boolean} `true` im Treffer-Frame, danach `false`.
   */
  takeSwing() {
    const swinging = this.currentAnimation === this.animations.attack;
    if (!swinging || this.frameIndex !== HIT_FRAME || this.struck) return false;
    this.struck = true;
    return true;
  }

  /**
   * Berechnet die Box, die das Schwert erreicht.
   * @returns {Object} Die Hitbox, in Blickrichtung um die Reichweite
   *   verlängert.
   */
  attackBox() {
    const box = this.hitbox();
    if (this.facingLeft) box.left -= SWORD_REACH;
    else box.right += SWORD_REACH;
    return box;
  }

  /**
   * Erlaubt im Block nur das Drehen, sonst die normale Steuerung.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  handleInput(delta) {
    if (this.isBlocking()) this.turn();
    else super.handleInput(delta);
  }

  /** Zeigt im Block die Block-Animation, sonst die normale Wahl. */
  chooseAnimation() {
    if (this.isBlocking()) this.setAnimation(this.animations.block);
    else super.chooseAnimation();
  }

  /**
   * Zählt zusätzlich den Timer für den Rückstoß herunter.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateTimers(delta) {
    super.updateTimers(delta);
    this.braceTimer = Math.max(this.braceTimer - delta, 0);
  }

  /**
   * Füllt Stamina nur auf, wenn der Knight nicht blockt.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  regenerate(delta) {
    if (!this.isBlocking()) super.regenerate(delta);
  }

  /**
   * Prüft, ob der Knight gerade blockt.
   * @returns {boolean} `true`, wenn die Taste gedrückt ist, die Stamina reicht
   *   und er frei am Boden steht.
   */
  isBlocking() {
    const busy = this.isAttacking() || this.isHurt() || this.isDead();
    const ready = this.onGround && this.energy >= BLOCK_COST;
    return this.keyboard.block && ready && !busy;
  }

  /**
   * Prüft, ob ein Treffer von vorn auf den Schild trifft.
   * @param {number} x - X-Position, von der der Treffer kommt.
   * @returns {boolean} `true`, wenn der Knight blockt und der Treffer aus der
   *   Blickrichtung kommt.
   */
  blocks(x) {
    const distance = x - this.centerX();
    const left = distance < 0;
    const outside = Math.abs(distance) > this.hitboxWidth / 2;
    return this.isBlocking() && left === this.facingLeft && outside;
  }

  /** Zieht Stamina für einen geblockten Treffer ab und startet den Rückstoß. */
  block() {
    this.energy -= BLOCK_COST;
    this.braceTimer = BRACE_TIME;
  }

  /**
   * Prüft, ob der Knight gerade einen Treffer abfängt.
   * @returns {boolean} `true` kurz nach einem geblockten Treffer.
   */
  isBracing() {
    return this.braceTimer > 0 && this.isBlocking();
  }

  /**
   * Berechnet, wie weit der Knight beim Abfangen zurückrutscht.
   * @returns {number} Versatz in Pixeln entgegen der Blickrichtung.
   */
  recoilShift() {
    if (!this.isBracing()) return 0;
    const shift = (RECOIL_SHIFT * this.braceTimer) / BRACE_TIME;
    if (this.facingLeft) return shift;
    return -shift;
  }

  /**
   * Zeichnet den Knight um den Rückstoß versetzt.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   * @param {number} x - Linke Kante, an der gezeichnet wird.
   */
  drawAt(ctx, x) {
    super.drawAt(ctx, x + this.recoilShift());
  }
}
