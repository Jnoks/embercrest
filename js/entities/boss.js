import Enemy from "./enemy.js";
import SpriteAnimation from "../sprite-animation.js";
import IceShard from "./ice-shard.js";
import Effect from "./effect.js";
import Lightning from "./lightning.js";
import Fireball from "./fireball.js";
import EmberShard from "./ember-shard.js";
import { sound } from "../sound.js";

const BOSS_PATH = "./assets/images/boss/";
const LIGHTNING_PATH = "./assets/images/lightning/";
const FIREBALL_PATH = "./assets/images/fireball/";
const CAST_DISTANCE = 220;
const RELEASE_FRAME = 4;
const HAND_REACH = 90;
const HAND_HEIGHT = 73;
const AIM_HEIGHT = 20;
const FLAME_REACH = 110;
const FLAME_HEIGHT = 52;
const LOOT_HEIGHT = 30;
const PHASES = 3;
const ONCE = { loop: false };
const ATTACK_COOLDOWNS = [2, 1.6, 1.2];
const SPELL_COOLDOWNS = [3, 2.2, 1.5];
const SPELLS = ["ice", "lightning", "fire"];
const SPEEDS = [60, 60, 110];
const RAGE_SIZE = 512;
const RAGE_HEIGHTS = [0, 196, 50];
const RAGE_EFFECTS = [
  null,
  new SpriteAnimation(LIGHTNING_PATH, "strike", 9, 0.08, { loop: false }),
  new SpriteAnimation(FIREBALL_PATH, "hit", 7, 0.1, { loop: false }),
];

export default class Boss extends Enemy {
  /**
   * Erstellt den Boss Hob.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Y-Position der Fußlinie.
   */
  constructor(x, y) {
    super(x, y, 256, 256);
    this.name = "Hob";
    this.kind = "boss";
    this.setBody();
    this.setStats();
    this.setSpells();
    this.animations = this.createAnimations();
    this.setAnimation(this.animations.idle);
  }

  /** Setzt Anker, Hitbox und Blickrichtung. */
  setBody() {
    this.anchorY = 207;
    this.anchorX = 99;
    this.hitboxWidth = 60;
    this.hitboxHeight = 100;
    this.facingLeft = true;
  }

  /** Setzt Leben, Tempo, Schaden und Reichweiten der ersten Phase. */
  setStats() {
    this.maxHealth = 240;
    this.health = this.maxHealth;
    this.speed = SPEEDS[0];
    this.damage = 20;
    this.hitFrame = 3;
    this.attackReach = 120;
    this.sightRange = 500;
    this.stopDistance = 90;
    this.attackCooldown = ATTACK_COOLDOWNS[0];
    this.hurtDuration = 0.2;
  }

  /** Setzt Zauber, Phase und Wutanfall auf den Anfang. */
  setSpells() {
    this.castTimer = 0;
    this.spellTimer = 0;
    this.spellLoaded = false;
    this.spellName = SPELLS[0];
    this.spellCount = 0;
    this.spellCooldown = SPELL_COOLDOWNS[0];
    this.phase = 1;
    this.rageTimer = 0;
    this.pendingEffect = null;
    this.lootTaken = false;
  }

  /**
   * Lädt alle Animationen des Bosses.
   * @returns {Object} Die Animationen, abgelegt unter ihrem Namen.
   */
  createAnimations() {
    return {
      idle: new SpriteAnimation(BOSS_PATH, "idle", 3, 0.3, { loopPause: 1 }),
      walk: new SpriteAnimation(BOSS_PATH, "walk", 6, 0.15),
      attack: new SpriteAnimation(BOSS_PATH, "attack", 7, 0.1, ONCE),
      hurt: new SpriteAnimation(BOSS_PATH, "hurt", 2, 0.1, ONCE),
      death: new SpriteAnimation(BOSS_PATH, "death", 6, 0.15, ONCE),
      ice: new SpriteAnimation(BOSS_PATH, "ice", 5, 0.1, ONCE),
      lightning: new SpriteAnimation(BOSS_PATH, "lightning", 5, 0.1, ONCE),
      fire: new SpriteAnimation(BOSS_PATH, "fire", 5, 0.1, ONCE),
      run: new SpriteAnimation(BOSS_PATH, "run", 6, 0.1),
      anger: new SpriteAnimation(BOSS_PATH, "anger", 5, 0.2, ONCE),
    };
  }

  /**
   * Wählt zwischen Wutanfall, Zaubern und normalem Verhalten.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    if (this.isRaging()) this.rage(delta);
    else if (this.isCasting() && !this.isDead()) this.cast(delta);
    else super.update(delta);
  }

  /**
   * Spielt den Wutanfall ab.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  rage(delta) {
    this.updateTimers(delta);
    this.setAnimation(this.animations.anger);
    this.animate(delta);
  }

  /**
   * Spielt die Zauber-Animation ab und löst den Zauber aus.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  cast(delta) {
    this.updateTimers(delta);
    this.setAnimation(this.animations[this.spellName]);
    this.animate(delta);
    this.releaseSpell();
  }

  /**
   * Zählt zusätzlich die Timer für Zauber und Wutanfall herunter.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateTimers(delta) {
    super.updateTimers(delta);
    this.castTimer = Math.max(this.castTimer - delta, 0);
    this.spellTimer = Math.max(this.spellTimer - delta, 0);
    this.rageTimer = Math.max(this.rageTimer - delta, 0);
  }

  /**
   * Prüft, ob der Boss gerade tobt.
   * @returns {boolean} `true`, solange der Wutanfall läuft.
   */
  isRaging() {
    return this.rageTimer > 0;
  }

  /**
   * Prüft, ob der Boss gerade zaubert.
   * @returns {boolean} `true`, solange die Zauber-Animation läuft.
   */
  isCasting() {
    return this.castTimer > 0;
  }

  /**
   * Zieht Leben ab und startet an den Schwellen die nächste Phase.
   * @param {number} amount - Höhe des Schadens.
   */
  takeDamage(amount) {
    if (this.isRaging()) return;
    super.takeDamage(amount);
    if (this.isAttacking() || this.isCasting()) this.hurtTimer = 0;
    if (this.health <= this.nextPhaseAt()) this.startRage();
  }

  /**
   * Berechnet, bei wie viel Leben die nächste Phase beginnt.
   * @returns {number} Die Schwelle des Lebens.
   */
  nextPhaseAt() {
    return (this.maxHealth * (PHASES - this.phase)) / PHASES;
  }

  /** Wechselt in die nächste Phase und startet den Wutanfall. */
  startRage() {
    if (this.isDead()) return;
    this.phase += 1;
    this.applyPhase();
    this.rageTimer = this.animations.anger.cycleDuration();
    this.hurtTimer = 0;
    this.attackTimer = 0;
    this.castTimer = 0;
    this.spellLoaded = false;
    this.pendingEffect = this.createRageEffect();
    sound.play("roar");
  }

  /** Stellt Tempo und cooldowns der aktuellen Phase ein. */
  applyPhase() {
    this.attackCooldown = ATTACK_COOLDOWNS[this.phase - 1];
    this.spellCooldown = SPELL_COOLDOWNS[this.phase - 1];
    this.speed = SPEEDS[this.phase - 1];
    this.spellCount = this.phase - 1;
    if (this.phase === PHASES) this.animations.walk = this.animations.run;
  }

  /**
   * Erstellt den Effekt, der den Wutanfall begleitet.
   * @returns {Effect} Der Effekt über dem Boss.
   */
  createRageEffect() {
    const centerY = this.y - RAGE_HEIGHTS[this.phase - 1];
    const animation = RAGE_EFFECTS[this.phase - 1];
    return new Effect(this.centerX(), centerY, RAGE_SIZE, animation);
  }

  /**
   * Gibt den neuen Effekt heraus und leert die Vormerkung.
   * @returns {Effect|null} Der Effekt oder `null`.
   */
  takeEffect() {
    const effect = this.pendingEffect;
    this.pendingEffect = null;
    return effect;
  }

  /** Dreht den Boss zur Figur und beginnt einen Zauber. */
  startCast() {
    this.facingLeft = this.targetX < this.centerX();
    this.chooseSpell();
    this.castTimer = this.animations[this.spellName].cycleDuration();
    this.spellTimer = this.spellCooldown;
    this.spellLoaded = true;
    this.shout();
  }

  /** Wählt reihum einen der Zauber, die der Boss in dieser Phase kennt. */
  chooseSpell() {
    const known = Math.min(this.phase, SPELLS.length);
    this.spellName = SPELLS[this.spellCount % known];
    this.spellCount += 1;
  }

  /**
   * Prüft, ob der Boss zaubern kann.
   * @returns {boolean} `true`, wenn der cooldown um ist und die Figur weit
   *   genug weg steht.
   */
  canCast() {
    const distance = Math.abs(this.targetX - this.centerX());
    return (
      this.spellTimer === 0 && this.seesTarget() && distance > CAST_DISTANCE
    );
  }

  /**
   * Zaubert aus der Ferne, sonst läuft der Boss auf die Figur zu.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  chase(delta) {
    if (this.canCast()) this.startCast();
    else super.chase(delta);
  }

  /**
   * Prüft, ob die Zauber-Animation das Frame erreicht hat, in dem der Zauber
   * losfliegt.
   * @returns {boolean} `true` im Frame des Zaubers.
   */
  isReleasing() {
    return (
      this.currentAnimation === this.animations[this.spellName] &&
      this.frameIndex === RELEASE_FRAME
    );
  }

  /** Erstellt den geladenen Zauber im passenden Frame. */
  releaseSpell() {
    if (!this.spellLoaded || !this.isReleasing()) return;
    this.pendingSpell = this.createSpell();
    this.spellLoaded = false;
  }

  /**
   * Erstellt den gewählten Zauber.
   * @returns {Object} Blitz, Feuerball oder Eissplitter.
   */
  createSpell() {
    if (this.spellName === "lightning") return this.createLightning();
    if (this.spellName === "fire") return this.createFireball();
    return this.createShard();
  }

  /**
   * Erstellt einen Blitz an der Stelle der Figur.
   * @returns {Lightning} Der Blitz.
   */
  createLightning() {
    return new Lightning(this.targetX, this.y);
  }

  /**
   * Erstellt einen Feuerball vor dem Boss, der auf die Figur zielt.
   * @returns {Fireball} Der Feuerball.
   */
  createFireball() {
    const x = this.frontX(FLAME_REACH);
    const fireball = new Fireball(x, this.y - FLAME_HEIGHT, this.facingLeft);
    fireball.aimAt(this.targetX, this.y);
    return fireball;
  }

  /**
   * Erstellt einen Eissplitter an der Hand, der auf die Figur zielt.
   * @returns {IceShard} Der Eissplitter.
   */
  createShard() {
    const x = this.frontX(HAND_REACH);
    const shard = new IceShard(x, this.y - HAND_HEIGHT, this.facingLeft);
    shard.aimAt(this.targetX, this.y - AIM_HEIGHT);
    return shard;
  }

  /**
   * Berechnet einen Punkt vor dem Boss.
   * @param {number} reach - Abstand von der Mitte in Pixeln.
   * @returns {number} X-Position in Blickrichtung.
   */
  frontX(reach) {
    if (this.facingLeft) return this.centerX() - reach;
    return this.centerX() + reach;
  }

  /**
   * Bleibt leer, das Leben des Bosses zeigt der Balken im HUD.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  drawHealth(ctx) {}

  /**
   * Gibt nach dem Tod einmal den Ember Shard des Bosses heraus.
   * @returns {EmberShard|null} Der Shard oder `null`.
   */
  takeLoot() {
    if (!this.isGone() || this.lootTaken) return null;
    this.lootTaken = true;
    return new EmberShard(this.centerX(), this.y - LOOT_HEIGHT);
  }
}
