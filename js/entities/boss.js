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
   * Creates the boss Hob.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Y position of the foot line.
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

  /** Sets anchor, hitbox and facing direction. */
  setBody() {
    this.anchorY = 207;
    this.anchorX = 99;
    this.hitboxWidth = 60;
    this.hitboxHeight = 100;
    this.facingLeft = true;
  }

  /** Sets health, speed, damage and ranges of the first phase. */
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

  /** Resets spells, phase and rage to the start. */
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
   * Loads all animations of the boss.
   * @returns {Object} The animations, stored under their names.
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
   * Chooses between rage, casting and normal behaviour.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    if (this.isRaging()) this.rage(delta);
    else if (this.isCasting() && !this.isDead()) this.cast(delta);
    else super.update(delta);
  }

  /**
   * Plays the rage animation.
   * @param {number} delta - Time since the last frame in seconds.
   */
  rage(delta) {
    this.updateTimers(delta);
    this.setAnimation(this.animations.anger);
    this.animate(delta);
  }

  /**
   * Plays the cast animation and releases the spell.
   * @param {number} delta - Time since the last frame in seconds.
   */
  cast(delta) {
    this.updateTimers(delta);
    this.setAnimation(this.animations[this.spellName]);
    this.animate(delta);
    this.releaseSpell();
  }

  /**
   * Also counts down the timers for spells and rage.
   * @param {number} delta - Time since the last frame in seconds.
   */
  updateTimers(delta) {
    super.updateTimers(delta);
    this.castTimer = Math.max(this.castTimer - delta, 0);
    this.spellTimer = Math.max(this.spellTimer - delta, 0);
    this.rageTimer = Math.max(this.rageTimer - delta, 0);
  }

  /**
   * Checks whether the boss is raging right now.
   * @returns {boolean} `true` while the rage is running.
   */
  isRaging() {
    return this.rageTimer > 0;
  }

  /**
   * Checks whether the boss is casting right now.
   * @returns {boolean} `true` while the cast animation is running.
   */
  isCasting() {
    return this.castTimer > 0;
  }

  /**
   * Subtracts health and starts the next phase at the thresholds.
   * @param {number} amount - Amount of damage.
   */
  takeDamage(amount) {
    if (this.isRaging()) return;
    super.takeDamage(amount);
    if (this.isAttacking() || this.isCasting()) this.hurtTimer = 0;
    if (this.health <= this.nextPhaseAt()) this.startRage();
  }

  /**
   * Calculates at how much health the next phase begins.
   * @returns {number} The health threshold.
   */
  nextPhaseAt() {
    return (this.maxHealth * (PHASES - this.phase)) / PHASES;
  }

  /** Switches to the next phase and starts the rage. */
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

  /** Sets speed and cooldowns of the current phase. */
  applyPhase() {
    this.attackCooldown = ATTACK_COOLDOWNS[this.phase - 1];
    this.spellCooldown = SPELL_COOLDOWNS[this.phase - 1];
    this.speed = SPEEDS[this.phase - 1];
    this.spellCount = this.phase - 1;
    if (this.phase === PHASES) this.animations.walk = this.animations.run;
  }

  /**
   * Creates the effect that goes with the rage.
   * @returns {Effect} The effect above the boss.
   */
  createRageEffect() {
    const centerY = this.y - RAGE_HEIGHTS[this.phase - 1];
    const animation = RAGE_EFFECTS[this.phase - 1];
    return new Effect(this.centerX(), centerY, RAGE_SIZE, animation);
  }

  /**
   * Hands out the new effect and clears the stored one.
   * @returns {Effect|null} The effect or `null`.
   */
  takeEffect() {
    const effect = this.pendingEffect;
    this.pendingEffect = null;
    return effect;
  }

  /** Turns the boss towards the hero and begins a spell. */
  startCast() {
    this.facingLeft = this.targetX < this.centerX();
    this.chooseSpell();
    this.castTimer = this.animations[this.spellName].cycleDuration();
    this.spellTimer = this.spellCooldown;
    this.spellLoaded = true;
    this.shout();
  }

  /** Picks in turn one of the spells the boss knows in this phase. */
  chooseSpell() {
    const known = Math.min(this.phase, SPELLS.length);
    this.spellName = SPELLS[this.spellCount % known];
    this.spellCount += 1;
  }

  /**
   * Checks whether the boss can cast.
   * @returns {boolean} `true` if the cooldown is over and the hero is far
   *   enough away.
   */
  canCast() {
    const distance = Math.abs(this.targetX - this.centerX());
    return (
      this.spellTimer === 0 && this.seesTarget() && distance > CAST_DISTANCE
    );
  }

  /**
   * Casts from a distance, otherwise the boss walks towards the hero.
   * @param {number} delta - Time since the last frame in seconds.
   */
  chase(delta) {
    if (this.canCast()) this.startCast();
    else super.chase(delta);
  }

  /**
   * Checks whether the cast animation has reached the frame in which the spell
   * flies off.
   * @returns {boolean} `true` in the frame of the spell.
   */
  isReleasing() {
    return (
      this.currentAnimation === this.animations[this.spellName] &&
      this.frameIndex === RELEASE_FRAME
    );
  }

  /** Creates the prepared spell in the matching frame. */
  releaseSpell() {
    if (!this.spellLoaded || !this.isReleasing()) return;
    this.pendingSpell = this.createSpell();
    this.spellLoaded = false;
  }

  /**
   * Creates the chosen spell.
   * @returns {Object} Lightning, fireball or ice shard.
   */
  createSpell() {
    if (this.spellName === "lightning") return this.createLightning();
    if (this.spellName === "fire") return this.createFireball();
    return this.createShard();
  }

  /**
   * Creates a lightning strike at the hero's position.
   * @returns {Lightning} The lightning.
   */
  createLightning() {
    return new Lightning(this.targetX, this.y);
  }

  /**
   * Creates a fireball in front of the boss that aims at the hero.
   * @returns {Fireball} The fireball.
   */
  createFireball() {
    const x = this.frontX(FLAME_REACH);
    const fireball = new Fireball(x, this.y - FLAME_HEIGHT, this.facingLeft);
    fireball.aimAt(this.targetX, this.y);
    return fireball;
  }

  /**
   * Creates an ice shard at the hand that aims at the hero.
   * @returns {IceShard} The ice shard.
   */
  createShard() {
    const x = this.frontX(HAND_REACH);
    const shard = new IceShard(x, this.y - HAND_HEIGHT, this.facingLeft);
    shard.aimAt(this.targetX, this.y - AIM_HEIGHT);
    return shard;
  }

  /**
   * Calculates a point in front of the boss.
   * @param {number} reach - Distance from the centre in pixels.
   * @returns {number} X position in the facing direction.
   */
  frontX(reach) {
    if (this.facingLeft) return this.centerX() - reach;
    return this.centerX() + reach;
  }

  /**
   * Does nothing. The health of the boss is shown by the bar in the HUD.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  drawHealth(ctx) {}

  /**
   * Hands out the boss's Ember Shard once after its death.
   * @returns {EmberShard|null} The shard or `null`.
   */
  takeLoot() {
    if (!this.isGone() || this.lootTaken) return null;
    this.lootTaken = true;
    return new EmberShard(this.centerX(), this.y - LOOT_HEIGHT);
  }
}
