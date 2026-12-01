import { CHATS } from "./data/story.js";
import { sound } from "./sound.js";
import { updateObjects, updateProjectiles } from "./update.js";

const ANSWER_DELAY = 0.9;

export default class Battle {
  /**
   * Erstellt den Kampf zwischen Spielfigur und Gegnern eines Levels.
   * @param {Object} level - Das Level mit Gegnern und Karte.
   * @param {Object} character - Die Spielfigur.
   */
  constructor(level, character) {
    this.level = level;
    this.character = character;
    this.bolts = [];
    this.spells = [];
  }

  /**
   * Aktualisiert Gegner, Zauber der Figur und Zauber der Gegner.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    this.updateEnemies(delta);
    this.updateBolts(delta);
    this.updateSpells(delta);
  }

  /**
   * Aktualisiert die Gegner und prüft Treffer in beide Richtungen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateEnemies(delta) {
    this.updateTargets();
    updateObjects(this.level.enemies, delta);
    this.checkCollisions();
    this.checkSwordHits();
  }

  /** Sagt jedem Gegner, wo die Figur ist und ob er sie sehen kann. */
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
   * Prüft, ob Fels die Sicht eines Gegners auf die Figur verdeckt.
   * @param {Object} enemy - Der Gegner.
   * @returns {boolean} `true`, wenn die Sichtlinie blockiert ist.
   */
  isHidden(enemy) {
    const character = this.character;
    const eye = { x: enemy.centerX(), y: enemy.centerY() };
    const target = { x: character.centerX(), y: character.centerY() };
    return this.level.map.blocksView(eye, target);
  }

  /**
   * Lässt einen Gegner rufen und, wenn möglich, einen zweiten antworten.
   * @param {Object} enemy - Der Gegner, der die Figur bemerkt hat.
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
   * Sucht einen anderen Gegner, der antworten kann.
   * @param {Object} enemy - Der Gegner, der zuerst spricht.
   * @returns {Object|null} Der Partner oder `null`.
   */
  findPartner(enemy) {
    for (let i = 0; i < this.level.enemies.length; i++) {
      const other = this.level.enemies[i];
      if (other !== enemy && other.canAnswer(enemy)) return other;
    }
    return null;
  }

  /** Lässt Gegner angreifen, wenn die Figur in ihrer Reichweite steht. */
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
   * Verletzt die Figur oder lässt den Gegner am Block abprallen.
   * @param {Object} enemy - Der Gegner, der zuschlägt.
   */
  strikeCharacter(enemy) {
    if (this.blockHit(enemy.centerX())) enemy.recoil();
    else this.character.takeDamage(enemy.damage);
  }

  /** Verletzt alle Gegner, die ein Schwerthieb trifft. */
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
   * Zieht einem Gegner Leben ab und spielt den passenden Ton.
   * @param {Object} enemy - Der getroffene Gegner.
   * @param {number} damage - Höhe des Schadens.
   */
  hurtEnemy(enemy, damage) {
    enemy.takeDamage(damage);
    if (enemy.isDead()) sound.play("defeat");
    else sound.play("hit");
  }

  /**
   * Übernimmt neue Zauber der Figur, bewegt sie und prüft Treffer.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateBolts(delta) {
    const bolt = this.character.takeBolt();
    if (bolt) this.bolts.push(bolt);
    this.bolts = updateProjectiles(this.bolts, delta);
    this.checkBoltHits();
  }

  /**
   * Bewegt die Zauber der Gegner und prüft Treffer auf Figur und Fels.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateSpells(delta) {
    this.collectSpells();
    this.spells = updateProjectiles(this.spells, delta);
    for (let i = 0; i < this.spells.length; i++) {
      this.hitCharacter(this.spells[i]);
      this.hitRock(this.spells[i]);
    }
  }

  /** Sammelt neue Zauber von allen Gegnern ein. */
  collectSpells() {
    for (let i = 0; i < this.level.enemies.length; i++) {
      const spell = this.level.enemies[i].takeSpell();
      if (spell) this.spells.push(spell);
    }
  }

  /** Prüft jeden Zauber der Figur gegen Fels und Gegner. */
  checkBoltHits() {
    for (let i = 0; i < this.bolts.length; i++) {
      this.hitRock(this.bolts[i]);
      for (let j = 0; j < this.level.enemies.length; j++) {
        this.hitEnemy(this.bolts[i], this.level.enemies[j]);
      }
    }
  }

  /**
   * Lässt ein Projektil zerplatzen, wenn es Fels trifft.
   * @param {Object} projectile - Das Projektil.
   */
  hitRock(projectile) {
    if (!projectile.isHitting()) return;
    if (this.level.map.hitsRock(projectile.hitbox())) projectile.explode();
  }

  /**
   * Verletzt einen Gegner, wenn ein Zauber der Figur ihn trifft.
   * @param {Object} bolt - Der Zauber der Figur.
   * @param {Object} enemy - Der Gegner.
   */
  hitEnemy(bolt, enemy) {
    if (!bolt.isHitting() || enemy.isDead()) return;
    if (!bolt.isColliding(enemy)) return;
    this.hurtEnemy(enemy, bolt.damage);
    bolt.explode();
  }

  /**
   * Lässt einen Zauber an der Figur zerplatzen und verletzt sie, wenn sie nicht
   * blockt.
   * @param {Object} spell - Der Zauber eines Gegners.
   */
  hitCharacter(spell) {
    if (!spell.isHitting()) return;
    if (!spell.isColliding(this.character)) return;
    if (!this.blockHit(spell.centerX())) this.hurtBySpell(spell);
    spell.explode();
  }

  /**
   * Zieht der Figur Leben ab und verlangsamt sie, wenn der Zauber das kann.
   * @param {Object} spell - Der Zauber, der getroffen hat.
   */
  hurtBySpell(spell) {
    this.character.takeDamage(spell.damage);
    if (spell.slowTime > 0) this.character.slow(spell.slowTime);
  }

  /**
   * Prüft, ob die Figur einen Treffer blockt, und führt den Block aus.
   * @param {number} x - X-Position, von der der Treffer kommt.
   * @returns {boolean} `true`, wenn der Treffer geblockt wurde.
   */
  blockHit(x) {
    const character = this.character;
    if (character.isInvincible() || !character.blocks(x)) return false;
    character.block();
    sound.play("block");
    return true;
  }
}
