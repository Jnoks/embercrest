import Mage from "./entities/mage.js";
import Knight from "./entities/knight.js";
import Heart from "./entities/heart.js";
import Hud from "./ui/hud.js";
import Battle from "./battle.js";
import { sound } from "./sound.js";
import { updateObjects, updateProjectiles } from "./update.js";

const SHAKE = 4;
const PUSH_RANGE = 320;
const PUSH_SPEED = 260;
const ROOM_OPEN_SPEED = 300;
const EDGE_MARGIN = 26;
const HEART_DROP = 40;
const HEART_GAP = 20;
const CAMERA_OFFSET = 100;
const HEROES = { mage: Mage, knight: Knight };

export default class World {
  /**
   * Erstellt die Welt eines Levels mit Spielfigur, HUD und Kampf.
   * @param {HTMLCanvasElement} canvas - Das Canvas, auf dem gezeichnet wird.
   * @param {Object} keyboard - Die Eingaben von Tastatur und Touch.
   * @param {Object} level - Das Level mit Karte, Gegnern und Objekten.
   * @param {Object} quest - Die Quest mit Fortschritt und Kontrollpunkt.
   */
  constructor(canvas, keyboard, level, quest) {
    this.canvas = canvas;
    this.ctx = this.createContext();
    this.cameraX = 0;
    this.leftLimit = 0;
    this.level = level;
    this.quest = quest;
    this.effects = [];
    this.bossPhase = this.level.boss.phase;
    this.createCharacter(keyboard);
    this.restore();
  }

  /**
   * Holt den 2D-Kontext des Canvas und schaltet die Glättung aus.
   * @returns {CanvasRenderingContext2D} Der 2D-Kontext für Pixel-Art.
   */
  createContext() {
    const ctx = this.canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return ctx;
  }

  /**
   * Erstellt den gewählten Helden, sein HUD und den Kampf.
   * @param {Object} keyboard - Die Eingaben von Tastatur und Touch.
   */
  createCharacter(keyboard) {
    const Hero = HEROES[this.quest.hero];
    this.character = new Hero(100, this.level.groundY, keyboard);
    this.hud = new Hud(this.quest.hero);
    this.battle = new Battle(this.level, this.character);
  }

  /**
   * Stellt Gegner-Leben und Schaden nach der Schwierigkeit ein.
   * @param {Object} difficulty - Die Werte der Schwierigkeit aus
   *   `DIFFICULTIES`.
   */
  applyDifficulty(difficulty) {
    this.setEnemyHealth(difficulty.health);
    this.character.damageFactor = difficulty.damage;
    this.character.damage = difficulty.swordDamage;
  }

  /**
   * Gibt jedem Gegner das Leben seiner Art.
   * @param {Object} health - Leben je Gegner-Art.
   */
  setEnemyHealth(health) {
    for (let i = 0; i < this.level.enemies.length; i++) {
      const enemy = this.level.enemies[i];
      enemy.maxHealth = health[enemy.kind];
      enemy.health = enemy.maxHealth;
    }
  }

  /**
   * Entfernt schon gesammelte Shards und setzt die Figur an den Kontrollpunkt.
   */
  restore() {
    const found = this.quest.found;
    const total = this.level.shards.length;
    this.level.shards = this.level.shards.filter(
      (shard) => !found.includes(shard.centerX()),
    );
    this.quest.shards = total - this.level.shards.length;
    this.respawn();
  }

  /** Setzt die Figur an den gespeicherten Kontrollpunkt und markiert ihn. */
  respawn() {
    const spawn = this.quest.spawn;
    if (spawn === null) return;
    this.character.x = spawn.x - this.character.anchorX;
    this.character.y = spawn.y;
    for (let i = 0; i < this.level.checkpoints.length; i++) {
      const checkpoint = this.level.checkpoints[i];
      checkpoint.setActive(checkpoint.centerX() === spawn.x);
    }
  }

  /** Zeichnet Hintergrund, Regen, die Szene hinter der Kamera und das HUD. */
  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawObjects(this.level.backgroundLayers);
    this.level.rain.draw(this.ctx);
    this.ctx.save();
    this.ctx.translate(-Math.round(this.cameraX) + this.shake(), this.shake());
    this.drawScene();
    this.ctx.restore();
    this.hud.draw(this.ctx);
  }

  /** Zeichnet alle Objekte des Levels in fester Reihenfolge. */
  drawScene() {
    this.drawObjects(this.level.tiles);
    this.drawObjects(this.level.checkpoints);
    this.drawObjects(this.level.shards);
    this.drawObjects(this.level.hearts);
    this.character.draw(this.ctx);
    this.drawObjects(this.level.traps);
    this.drawObjects(this.level.enemies);
    this.drawObjects(this.battle.bolts);
    this.drawObjects(this.battle.spells);
    this.drawObjects(this.effects);
  }

  /**
   * Zeichnet alle Objekte einer Liste.
   * @param {Object[]} objects - Objekte mit einer Methode `draw`.
   */
  drawObjects(objects) {
    for (let i = 0; i < objects.length; i++) {
      objects[i].draw(this.ctx);
    }
  }

  /**
   * Aktualisiert die ganze Welt für einen Frame.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    this.updateScenery(delta);
    this.moveCharacter(delta);
    this.updateBossRoom(delta);
    this.keepInside();
    this.battle.update(delta);
    this.updateEffects(delta);
    this.updateQuest(delta);
    this.collectHearts(delta);
    this.updateTraps(delta);
    this.hud.update(this.character, this.level.boss, this.quest);
    this.updateCamera();
  }

  /** Lässt die Kamera der Figur folgen und verschiebt den Hintergrund. */
  updateCamera() {
    const max = this.level.width - this.canvas.width;
    const x = Math.max(this.character.x - CAMERA_OFFSET, this.leftLimit);
    this.cameraX = Math.min(x, max);
    for (let i = 0; i < this.level.backgroundLayers.length; i++) {
      this.level.backgroundLayers[i].scrollTo(this.cameraX);
    }
  }

  /**
   * Bewegt die Figur und prüft Wände, Decke und Boden.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  moveCharacter(delta) {
    const character = this.character;
    const lastX = character.x;
    const lastY = character.y;
    character.update(delta);
    this.pushCharacter(delta);
    this.stopAtWalls(lastX, lastY);
    this.stopAtCeiling(lastY);
    this.landOnTiles(lastY);
  }

  /**
   * Setzt die Figur zurück, wenn sie seitlich in eine Wand läuft.
   * @param {number} lastX - X-Position vor der Bewegung.
   * @param {number} lastY - Y-Position vor der Bewegung.
   */
  stopAtWalls(lastX, lastY) {
    const box = this.character.hitbox();
    const rise = lastY - this.character.y;
    box.top += rise;
    box.bottom += rise;
    if (this.level.map.hitsWall(box)) this.character.x = lastX;
  }

  /**
   * Stoppt den Sprung, wenn der Kopf an die Decke stößt.
   * @param {number} lastY - Y-Position vor der Bewegung.
   */
  stopAtCeiling(lastY) {
    const character = this.character;
    if (character.velocityY >= 0) return;
    if (this.level.map.hitsTop(character.hitbox())) {
      character.y = lastY;
      character.velocityY = 0;
    }
  }

  /**
   * Lässt die Figur auf dem Boden unter ihr landen oder fallen.
   * @param {number} lastY - Y-Position vor der Bewegung.
   */
  landOnTiles(lastY) {
    const character = this.character;
    const floor = this.level.map.floorUnder(character.hitbox(), lastY);
    if (floor === null) character.onGround = false;
    else character.land(floor);
  }

  /**
   * Bewegt die Ebenen des Hintergrunds und den Regen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateScenery(delta) {
    updateObjects(this.level.backgroundLayers, delta);
    this.level.rain.update(delta);
  }

  /**
   * Übernimmt neue Effekte von Boss und Tor und aktualisiert alle Effekte.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateEffects(delta) {
    const effect = this.level.boss.takeEffect();
    if (effect) this.effects.push(effect);
    const star = this.level.gate.takeEffect();
    if (star) this.effects.push(star);
    this.effects = updateProjectiles(this.effects, delta);
  }

  /**
   * Aktualisiert Kontrollpunkte, Shards, die Szene am Tor und Latch.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateQuest(delta) {
    const latch = this.level.latch;
    const scene = this.level.scene;
    this.updateCheckpoints();
    this.collectShards(delta);
    this.updateScene();
    latch.update(delta);
    latch.marked = this.quest.state === "new";
    latch.near = !scene.isRunning() && this.character.isColliding(latch);
    if (latch.near && this.character.wantsToTalk()) this.quest.meet();
  }

  /** Aktiviert einen Kontrollpunkt, wenn die Figur ihn berührt. */
  updateCheckpoints() {
    if (this.character.isDead()) return;
    for (let i = 0; i < this.level.checkpoints.length; i++) {
      const checkpoint = this.level.checkpoints[i];
      if (this.isAhead(checkpoint) && this.character.isColliding(checkpoint)) {
        this.activate(checkpoint);
      }
    }
  }

  /**
   * Prüft, ob ein Kontrollpunkt weiter rechts liegt als der gespeicherte.
   * @param {Object} checkpoint - Der Kontrollpunkt.
   * @returns {boolean} `true`, wenn er weiter rechts liegt oder noch keiner
   *   gespeichert ist.
   */
  isAhead(checkpoint) {
    const spawn = this.quest.spawn;
    return spawn === null || checkpoint.centerX() > spawn.x;
  }

  /**
   * Aktiviert einen Kontrollpunkt und speichert ihn als Startpunkt.
   * @param {Object} checkpoint - Der Kontrollpunkt.
   */
  activate(checkpoint) {
    for (let i = 0; i < this.level.checkpoints.length; i++) {
      this.level.checkpoints[i].setActive(false);
    }
    checkpoint.setActive(true);
    this.quest.reach({ x: checkpoint.centerX(), y: checkpoint.y });
    this.effects.push(checkpoint.createEffect());
    sound.play("checkpoint");
  }

  /**
   * Startet die Szene am Tor, wenn die Quest erfüllt ist und die Figur im
   * Boss-Raum steht.
   */
  updateScene() {
    const scene = this.level.scene;
    const ready = this.quest.isComplete() && this.isInBossRoom();
    if (ready && !scene.isRunning()) scene.start(this.character, this.quest);
    scene.update();
  }

  /**
   * Sammelt berührte Shards ein und übernimmt den Shard des Bosses.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  collectShards(delta) {
    const loot = this.level.boss.takeLoot();
    if (loot) this.level.shards.push(loot);
    for (let i = 0; i < this.level.shards.length; i++) {
      const shard = this.level.shards[i];
      if (this.character.isColliding(shard)) {
        shard.done = true;
        this.quest.collect(shard.centerX());
        sound.play("shard");
      }
    }
    this.level.shards = updateProjectiles(this.level.shards, delta);
  }

  /** Lässt zwei Herzen fallen, wenn der Boss die Phase wechselt. */
  dropHearts() {
    const boss = this.level.boss;
    const y = boss.y - HEART_DROP;
    if (boss.phase === this.bossPhase) return;
    this.bossPhase = boss.phase;
    this.level.hearts.push(new Heart(boss.centerX() - HEART_GAP, y));
    this.level.hearts.push(new Heart(boss.centerX() + HEART_GAP, y));
  }

  /**
   * Heilt die Figur an berührten Herzen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  collectHearts(delta) {
    this.dropHearts();
    for (let i = 0; i < this.level.hearts.length; i++) {
      const heart = this.level.hearts[i];
      if (this.character.canHeal() && this.character.isColliding(heart)) {
        this.character.heal(heart.amount);
        heart.done = true;
        sound.play("heart");
      }
    }
    this.level.hearts = updateProjectiles(this.level.hearts, delta);
  }

  /**
   * Gibt den Fallen die Position der Figur und prüft Berührungen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateTraps(delta) {
    for (let i = 0; i < this.level.traps.length; i++) {
      const trap = this.level.traps[i];
      trap.targetX = this.character.centerX();
      trap.targetY = this.character.y;
      if (this.character.isColliding(trap)) this.touchTrap(trap);
    }
    this.level.traps = updateProjectiles(this.level.traps, delta);
  }

  /**
   * Löst eine Falle aus und verletzt die Figur, wenn die Falle trifft.
   * @param {Object} trap - Die berührte Falle.
   */
  touchTrap(trap) {
    trap.touch();
    if (trap.isHitting()) this.character.takeDamage(trap.damage);
  }

  /**
   * Schließt den Boss-Raum im Kampf und öffnet ihn nach dem Sieg wieder.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateBossRoom(delta) {
    const boss = this.level.boss;
    this.level.gate.update(delta);
    this.checkGate();
    if (boss.isGone()) this.endFight();
    if (boss.isDead()) {
      this.leftLimit = Math.max(this.leftLimit - ROOM_OPEN_SPEED * delta, 0);
    } else if (this.isInBossRoom() || boss.sightRange > 0) {
      this.leftLimit = this.cameraX;
      boss.sightRange = this.canvas.width;
      this.quest.faceBoss();
      sound.playMusic("boss");
    }
  }

  /** Beendet den Boss-Kampf: Quest weiter, Regen aus, Musik zurück. */
  endFight() {
    this.quest.beatBoss();
    this.level.rain.stop();
    sound.playMusic("forest");
  }

  /**
   * Prüft, ob die Kamera am rechten Ende des Levels steht.
   * @returns {boolean} `true` im Boss-Raum.
   */
  isInBossRoom() {
    return this.cameraX === this.level.width - this.canvas.width;
  }

  /** Zeigt den Hinweis zum verschlossenen Tor, wenn die Figur es berührt. */
  checkGate() {
    const gate = this.level.gate;
    const scene = this.level.scene;
    if (gate.unlocked || scene.isRunning()) return;
    if (!this.level.boss.isGone()) return;
    if (this.character.isColliding(gate)) this.quest.showOnce(scene.locked);
  }

  /** Hält die Figur zwischen der linken Grenze und dem Ende des Levels. */
  keepInside() {
    const character = this.character;
    const min = this.leftLimit + EDGE_MARGIN - character.anchorX;
    const max = this.level.width - EDGE_MARGIN - character.anchorX;
    character.x = Math.min(Math.max(character.x, min), max);
  }

  /**
   * Schiebt die Figur weg, während der Boss tobt.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  pushCharacter(delta) {
    const boss = this.level.boss;
    if (!boss.isRaging() || this.character.isDead()) return;
    const distance = this.character.centerX() - boss.centerX();
    if (Math.abs(distance) > PUSH_RANGE) return;
    this.character.x += Math.sign(distance) * PUSH_SPEED * delta;
  }

  /**
   * Liefert den Versatz für das Wackeln der Kamera.
   * @returns {number} Zufälliger Versatz in Pixeln, sonst 0.
   */
  shake() {
    if (!this.level.boss.isRaging() || this.isOver()) return 0;
    return Math.round((Math.random() * 2 - 1) * SHAKE);
  }

  /**
   * Prüft, ob das Spiel verloren ist.
   * @returns {boolean} `true`, wenn die Figur gestorben und verschwunden ist.
   */
  isOver() {
    return this.character.isGone();
  }

  /**
   * Prüft, ob das Level geschafft ist.
   * @returns {boolean} `true`, wenn die Figur durch das offene Tor gegangen
   *   ist.
   */
  isWon() {
    const gate = this.level.gate;
    if (!gate.open || this.character.isDead()) return false;
    return this.character.alpha === 0;
  }
}
