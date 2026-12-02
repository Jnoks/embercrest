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
   * Creates an enemy with target, attack and speech bubble.
   * @param {number} x - Left edge in pixels.
   * @param {number} y - Y position of the foot line.
   * @param {number} width - Width of the image in pixels.
   * @param {number} height - Height of the image in pixels.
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

  /** Resets target and sight range to the start. */
  setTarget() {
    this.targetX = 0;
    this.targetY = 0;
    this.targetHidden = false;
    this.sightRange = 0;
    this.stopDistance = 0;
  }

  /** Resets the values for close combat and shots to the start. */
  setAttack() {
    this.pendingSpell = null;
    this.shotCooldown = 0;
    this.releaseFrame = 0;
    this.shotLoaded = false;
    this.hitFrame = 0;
    this.attackReach = 0;
    this.attackCooldown = 0;
  }

  /** Resets shouts, greeting and speech bubble to the start. */
  setSpeech() {
    this.lines = [];
    this.greetings = [];
    this.greeted = false;
    this.cry = "";
    this.bubble = new SpeechBubble();
  }

  /**
   * Limits the enemy to its platform.
   * @param {Object} zone - Left and right edge of the platform.
   */
  setZone(zone) {
    this.minX = zone.left + this.hitboxWidth / 2;
    this.maxX = zone.right - this.hitboxWidth / 2;
  }

  /**
   * Picks animation and behaviour by the state of the enemy.
   * @param {number} delta - Time since the last frame in seconds.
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
   * Counts down the timers and updates the speech bubble.
   * @param {number} delta - Time since the last frame in seconds.
   */
  updateTimers(delta) {
    super.updateTimers(delta);
    this.bubble.update(delta);
  }

  /**
   * Subtracts health and puts the enemy on alert with a wide sight range.
   * @param {number} amount - Amount of damage.
   */
  takeDamage(amount) {
    super.takeDamage(amount);
    this.sightRange = ALERT_RANGE;
  }

  /** Cancels the attack and makes the enemy flinch for a moment. */
  recoil() {
    this.hurtTimer = RECOIL_TIME;
    this.attackTimer = 0;
  }

  /**
   * Checks whether the hero is within sight range and not hidden.
   * @returns {boolean} `true` if the enemy sees the hero.
   */
  seesTarget() {
    if (this.targetHidden) return false;
    return Math.abs(this.targetX - this.centerX()) <= this.sightRange;
  }

  /**
   * Turns the enemy towards the hero and walks towards the hero.
   * @param {number} delta - Time since the last frame in seconds.
   */
  chase(delta) {
    const distance = this.targetX - this.centerX();
    if (this.seesTarget()) this.facingLeft = distance < 0;
    if (this.canWalk(distance)) this.walk(delta);
    else this.setAnimation(this.animations.idle);
  }

  /**
   * Checks whether the enemy may keep walking.
   * @param {number} distance - Distance to the hero in pixels, negative to the
   *   left.
   * @returns {boolean} `true` if it sees the hero, is not at the edge and is
   *   still too far away.
   */
  canWalk(distance) {
    if (!this.seesTarget() || this.isAtEdge()) return false;
    return Math.abs(distance) >= this.stopDistance;
  }

  /**
   * Checks whether the enemy stands at the edge of its platform.
   * @returns {boolean} `true` at the edge in the facing direction.
   */
  isAtEdge() {
    if (this.facingLeft) return this.centerX() <= this.minX;
    return this.centerX() >= this.maxX;
  }

  /**
   * Walks in the facing direction.
   * @param {number} delta - Time since the last frame in seconds.
   */
  walk(delta) {
    this.setAnimation(this.animations.walk);
    if (this.facingLeft) this.moveLeft(delta);
    else this.moveRight(delta);
  }

  /** Starts an attack when the enemy is ready. */
  attack() {
    if (this.isOnCooldown() || this.isHurt() || this.isDead()) return;
    this.attackTimer = this.animations.attack.cycleDuration();
    this.cooldownTimer = this.attackCooldown;
    this.shout();
  }

  /** Sometimes shouts a phrase during an attack. */
  shout() {
    if (this.lines.length === 0 || Math.random() > SHOUT_CHANCE) return;
    this.bubble.say(this.pick(this.lines));
  }

  /**
   * Reports once that the enemy has noticed the hero.
   * @returns {boolean} `true` on first sight, if it has something to say.
   */
  notices() {
    if (this.greeted || this.isDead() || !this.seesTarget()) return false;
    this.greeted = true;
    return this.greetings.length > 0;
  }

  /**
   * Checks whether this enemy can answer another one.
   * @param {Object} other - The enemy that speaks first.
   * @returns {boolean} `true` if it stands nearby at the same height and has
   *   not said anything yet.
   */
  canAnswer(other) {
    if (this.greeted || this.isDead()) return false;
    const distance = Math.abs(this.centerX() - other.centerX());
    const near = distance < CHAT_RANGE && this.y === other.y;
    return near && this.greetings.length > 0;
  }

  /** Says a random greeting. */
  greet() {
    this.bubble.say(this.pick(this.greetings));
  }

  /**
   * Picks a phrase at random.
   * @param {string[][]} lines - The phrases to choose from, each as a list of
   *   lines.
   * @returns {string[]} The lines of the chosen phrase.
   */
  pick(lines) {
    return lines[Math.floor(Math.random() * lines.length)];
  }

  /** Starts a shot that flies off in the matching frame. */
  shoot() {
    this.attackTimer = this.animations.attack.cycleDuration();
    this.cooldownTimer = this.shotCooldown;
    this.shotLoaded = true;
  }

  /**
   * Checks whether the attack animation has reached the frame for the shot.
   * @returns {boolean} `true` in the frame of the shot.
   */
  isReleasing() {
    const attacking = this.currentAnimation === this.animations.attack;
    return attacking && this.frameIndex === this.releaseFrame;
  }

  /** Creates the prepared projectile in the matching frame. */
  releaseShot() {
    if (!this.shotLoaded || !this.isReleasing()) return;
    this.shotLoaded = false;
    this.pendingSpell = this.createShot();
  }

  /**
   * Creates the projectile of the enemy.
   * @returns {Object|null} Always `null`, only enemies with a ranged attack
   *   override this.
   */
  createShot() {
    return null;
  }

  /**
   * Hands out the new projectile and clears the stored one.
   * @returns {Object|null} The projectile or `null`.
   */
  takeSpell() {
    const spell = this.pendingSpell;
    this.pendingSpell = null;
    return spell;
  }

  /**
   * Checks whether the attack is in its hit frame right now.
   * @returns {boolean} `true` in the hit frame.
   */
  isHitting() {
    return (
      this.currentAnimation === this.animations.attack &&
      this.frameIndex === this.hitFrame
    );
  }

  /**
   * Calculates the box the attack reaches.
   * @returns {Object} The hitbox, extended by the range in the facing
   *   direction.
   */
  attackBox() {
    const box = this.hitbox();
    if (this.facingLeft) box.left -= this.attackReach;
    else box.right += this.attackReach;
    return box;
  }

  /**
   * Draws the enemy, its health bar and its speech bubble.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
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
   * Draws the health bar as soon as health is missing.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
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
   * Also draws the box of the attack for testing.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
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
