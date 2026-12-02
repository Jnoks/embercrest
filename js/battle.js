import { CHATS } from "./data/story.js";
import { sound } from "./sound.js";
import { updateObjects, updateProjectiles } from "./update.js";

const ANSWER_DELAY = 0.9;

export default class Battle {
  /**
   * Creates the battle between the hero and the enemies of a level.
   * @param {Object} level - The level with enemies and map.
   * @param {Object} character - The hero.
   */
  constructor(level, character) {
    this.level = level;
    this.character = character;
    this.bolts = [];
    this.spells = [];
  }

  /**
   * Updates the enemies, the hero's bolts and the enemies' spells.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    this.updateEnemies(delta);
    this.updateBolts(delta);
    this.updateSpells(delta);
  }

  /**
   * Updates the enemies and checks for hits in both directions.
   * @param {number} delta - Time since the last frame in seconds.
   */
  updateEnemies(delta) {
    this.updateTargets();
    updateObjects(this.level.enemies, delta);
    this.checkCollisions();
    this.checkSwordHits();
  }

  /** Tells every enemy where the hero is and whether it can see the hero. */
  updateTargets() {
    for (let i = 0; i < this.level.enemies.length; i++) {
      const enemy = this.level.enemies[i];
      enemy.targetX = this.character.centerX();
      enemy.targetY = this.character.centerY();
      enemy.targetHidden = this.isHidden(enemy);
      if (enemy.notices()) this.startChat(enemy);
    }
  }

  /**
   * Checks whether rock blocks an enemy's view of the hero.
   * @param {Object} enemy - The enemy.
   * @returns {boolean} `true` if the line of sight is blocked.
   */
  isHidden(enemy) {
    const character = this.character;
    const eye = { x: enemy.centerX(), y: enemy.centerY() };
    const target = { x: character.centerX(), y: character.centerY() };
    return this.level.map.blocksView(eye, target);
  }

  /**
   * Makes an enemy call out and, if possible, a second one answer.
   * @param {Object} enemy - The enemy that noticed the hero.
   */
  startChat(enemy) {
    const partner = this.findPartner(enemy);
    if (enemy.cry) sound.play(enemy.cry);
    if (partner === null) {
      enemy.greet();
      return;
    }
    const chat = CHATS[Math.floor(Math.random() * CHATS.length)];
    enemy.bubble.say(chat.first);
    partner.bubble.say(chat.second, ANSWER_DELAY);
    partner.greeted = true;
  }

  /**
   * Looks for another enemy that can answer.
   * @param {Object} enemy - The enemy that speaks first.
   * @returns {Object|null} The partner or `null`.
   */
  findPartner(enemy) {
    for (let i = 0; i < this.level.enemies.length; i++) {
      const other = this.level.enemies[i];
      if (other !== enemy && other.canAnswer(enemy)) return other;
    }
    return null;
  }

  /** Makes enemies attack when the hero stands within their range. */
  checkCollisions() {
    if (this.character.isDead() || this.level.scene.isRunning()) return;
    for (let i = 0; i < this.level.enemies.length; i++) {
      const enemy = this.level.enemies[i];
      if (this.character.overlaps(enemy.attackBox())) {
        enemy.attack();
        if (enemy.isHitting()) this.strikeCharacter(enemy);
      }
    }
  }

  /**
   * Hurts the hero or makes the enemy bounce off the block.
   * @param {Object} enemy - The enemy that strikes.
   */
  strikeCharacter(enemy) {
    if (this.blockHit(enemy.centerX())) enemy.recoil();
    else this.character.takeDamage(enemy.damage);
  }

  /** Hurts every enemy that a sword swing hits. */
  checkSwordHits() {
    if (!this.character.takeSwing()) return;
    const box = this.character.attackBox();
    for (let i = 0; i < this.level.enemies.length; i++) {
      const enemy = this.level.enemies[i];
      if (!enemy.isDead() && enemy.overlaps(box)) {
        this.hurtEnemy(enemy, this.character.damage);
      }
    }
  }

  /**
   * Deals damage to an enemy and plays the matching sound.
   * @param {Object} enemy - The enemy that was hit.
   * @param {number} damage - Amount of damage.
   */
  hurtEnemy(enemy, damage) {
    enemy.takeDamage(damage);
    if (enemy.isDead()) sound.play("defeat");
    else sound.play("hit");
  }

  /**
   * Picks up new bolts from the hero, moves them and checks for hits.
   * @param {number} delta - Time since the last frame in seconds.
   */
  updateBolts(delta) {
    const bolt = this.character.takeBolt();
    if (bolt) this.bolts.push(bolt);
    this.bolts = updateProjectiles(this.bolts, delta);
    this.checkBoltHits();
  }

  /**
   * Moves the enemies' spells and checks for hits on hero and rock.
   * @param {number} delta - Time since the last frame in seconds.
   */
  updateSpells(delta) {
    this.collectSpells();
    this.spells = updateProjectiles(this.spells, delta);
    for (let i = 0; i < this.spells.length; i++) {
      this.hitCharacter(this.spells[i]);
      this.hitRock(this.spells[i]);
    }
  }

  /** Collects new spells from all enemies. */
  collectSpells() {
    for (let i = 0; i < this.level.enemies.length; i++) {
      const spell = this.level.enemies[i].takeSpell();
      if (spell) this.spells.push(spell);
    }
  }

  /** Checks every bolt of the hero against rock and enemies. */
  checkBoltHits() {
    for (let i = 0; i < this.bolts.length; i++) {
      this.hitRock(this.bolts[i]);
      for (let j = 0; j < this.level.enemies.length; j++) {
        this.hitEnemy(this.bolts[i], this.level.enemies[j]);
      }
    }
  }

  /**
   * Makes a projectile burst when it hits rock.
   * @param {Object} projectile - The projectile.
   */
  hitRock(projectile) {
    if (!projectile.isHitting()) return;
    if (this.level.map.hitsRock(projectile.hitbox())) projectile.explode();
  }

  /**
   * Hurts an enemy when one of the hero's bolts hits it.
   * @param {Object} bolt - The hero's bolt.
   * @param {Object} enemy - The enemy.
   */
  hitEnemy(bolt, enemy) {
    if (!bolt.isHitting() || enemy.isDead()) return;
    if (!bolt.isColliding(enemy)) return;
    this.hurtEnemy(enemy, bolt.damage);
    bolt.explode();
  }

  /**
   * Makes a spell burst on the hero and hurts the hero unless the hero blocks.
   * @param {Object} spell - The spell of an enemy.
   */
  hitCharacter(spell) {
    if (!spell.isHitting()) return;
    if (!spell.isColliding(this.character)) return;
    if (!this.blockHit(spell.centerX())) this.hurtBySpell(spell);
    spell.explode();
  }

  /**
   * Deals damage to the hero and slows the hero down if the spell can do that.
   * @param {Object} spell - The spell that hit.
   */
  hurtBySpell(spell) {
    this.character.takeDamage(spell.damage);
    if (spell.slowTime > 0) this.character.slow(spell.slowTime);
  }

  /**
   * Checks whether the hero blocks a hit and carries out the block.
   * @param {number} x - X position the hit comes from.
   * @returns {boolean} `true` if the hit was blocked.
   */
  blockHit(x) {
    const character = this.character;
    if (character.isInvincible() || !character.blocks(x)) return false;
    character.block();
    sound.play("block");
    return true;
  }
}
