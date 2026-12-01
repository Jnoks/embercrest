import Autopilot from "./autopilot.js";
import TextBox from "./ui/text-box.js";

const STEPS = [
  "gather",
  "trade",
  "reachLock",
  "pickLock",
  "reachLock",
  "pickLock",
  "unlock",
  "open",
  "narrate",
  "stepAside",
  "farewell",
];
const ENTRY_DISTANCE = 1000;
const HERO_DISTANCE = 70;
const LOCK_DISTANCE = 30;
const SIDE_DISTANCE = 50;
const EXIT_DISTANCE = 50;
const TOLERANCE = 8;

export default class GateScene {
  /**
   * Erstellt die Szene, in der Latch das Tor öffnet.
   * @param {Object} gate - Das Tor.
   * @param {Object} latch - Der NPC Latch.
   * @param {Object} texts - Name und Texte des Tors.
   */
  constructor(gate, latch, texts) {
    this.gate = gate;
    this.latch = latch;
    this.locked = new TextBox(texts.name, texts.locked);
    this.opened = new TextBox(texts.name, texts.opened);
    this.autopilot = new Autopilot();
    this.character = null;
    this.quest = null;
    this.keyboard = null;
    this.index = STEPS.length;
  }

  /**
   * Prüft, ob die Szene gerade läuft.
   * @returns {boolean} `true`, solange noch Schritte offen sind.
   */
  isRunning() {
    return this.index < STEPS.length;
  }

  /**
   * Startet die Szene und übergibt die Steuerung der Figur an den Autopilot.
   * @param {Object} character - Die Spielfigur.
   * @param {Object} quest - Die Quest.
   */
  start(character, quest) {
    this.character = character;
    this.quest = quest;
    this.keyboard = character.keyboard;
    character.keyboard = this.autopilot;
    this.latch.x = this.gate.centerX() - ENTRY_DISTANCE;
    this.index = 0;
  }

  /** Führt den aktuellen Schritt aus und gibt am Ende die Steuerung zurück. */
  update() {
    this.exit();
    if (!this.isRunning()) return;
    const step = STEPS[this.index];
    if (this[step]()) this.index += 1;
    if (!this.isRunning()) this.character.keyboard = this.keyboard;
  }

  /** Lässt die Figur durch das offene Tor gehen und dabei verblassen. */
  exit() {
    if (this.isRunning() || !this.gate.open) return;
    const distance = this.gate.centerX() - this.character.centerX();
    if (distance > EXIT_DISTANCE) return;
    this.autopilot.right = true;
    this.character.keyboard = this.autopilot;
    this.character.alpha = Math.max(distance / EXIT_DISTANCE, 0);
  }

  /**
   * Führt die Figur vor das Tor und Latch an das Schloss.
   * @returns {boolean} `true`, wenn beide angekommen sind.
   */
  gather() {
    const target = this.gate.centerX() - HERO_DISTANCE;
    const distance = target - this.character.centerX();
    this.autopilot.right = distance > TOLERANCE;
    this.autopilot.left = distance < -TOLERANCE;
    this.latch.runTo(this.gate.centerX() - LOCK_DISTANCE);
    return Math.abs(distance) <= TOLERANCE && !this.latch.isMoving();
  }

  /**
   * Dreht beide zueinander und gibt die Shards ab.
   * @returns {boolean} Immer `true`, der Schritt ist sofort fertig.
   */
  trade() {
    this.character.facingLeft = false;
    this.latch.facingLeft = true;
    this.quest.deliver();
    return true;
  }

  /**
   * Dreht Latch zum Schloss und lässt ihn daran arbeiten.
   * @returns {boolean} Immer `true`, der Schritt ist sofort fertig.
   */
  reachLock() {
    this.latch.facingLeft = false;
    this.latch.work();
    return true;
  }

  /**
   * Wartet, bis Latch mit seiner Bewegung am Schloss fertig ist.
   * @returns {boolean} `true`, wenn Latch fertig ist.
   */
  pickLock() {
    return !this.latch.isAttacking();
  }

  /**
   * Entriegelt das Tor.
   * @returns {boolean} Immer `true`, der Schritt ist sofort fertig.
   */
  unlock() {
    this.gate.unlock();
    return true;
  }

  /**
   * Wartet, bis das Tor offen ist.
   * @returns {boolean} `true`, wenn das Tor offen ist.
   */
  open() {
    return this.gate.open;
  }

  /**
   * Zeigt den Text zum geöffneten Tor.
   * @returns {boolean} Immer `true`, der Schritt ist sofort fertig.
   */
  narrate() {
    this.quest.showOnce(this.opened);
    return true;
  }

  /**
   * Lässt Latch neben das Tor treten.
   * @returns {boolean} `true`, wenn Latch angekommen ist.
   */
  stepAside() {
    this.latch.runTo(this.gate.centerX() + SIDE_DISTANCE);
    return !this.latch.isMoving();
  }

  /**
   * Dreht Latch zur Figur und zeigt seinen Abschied.
   * @returns {boolean} Immer `true`, der Schritt ist sofort fertig.
   */
  farewell() {
    this.latch.facingLeft = true;
    this.quest.showOnce(this.quest.farewell);
    return true;
  }
}
