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
   * Creates the scene in which Latch opens the gate.
   * @param {Object} gate - The gate.
   * @param {Object} latch - The NPC Latch.
   * @param {Object} texts - Name and texts of the gate.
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
   * Checks whether the scene is running right now.
   * @returns {boolean} `true` as long as steps are left.
   */
  isRunning() {
    return this.index < STEPS.length;
  }

  /**
   * Starts the scene and hands the controls of the hero to the autopilot.
   * @param {Object} character - The hero.
   * @param {Object} quest - The quest.
   */
  start(character, quest) {
    this.character = character;
    this.quest = quest;
    this.keyboard = character.keyboard;
    character.keyboard = this.autopilot;
    this.latch.x = this.gate.centerX() - ENTRY_DISTANCE;
    this.index = 0;
  }

  /** Carries out the current step and gives the controls back at the end. */
  update() {
    this.exit();
    if (!this.isRunning()) return;
    const step = STEPS[this.index];
    if (this[step]()) this.index += 1;
    if (!this.isRunning()) this.character.keyboard = this.keyboard;
  }

  /** Lets the hero walk through the open gate and fade while doing so. */
  exit() {
    if (this.isRunning() || !this.gate.open) return;
    const distance = this.gate.centerX() - this.character.centerX();
    if (distance > EXIT_DISTANCE) return;
    this.autopilot.right = true;
    this.character.keyboard = this.autopilot;
    this.character.alpha = Math.max(distance / EXIT_DISTANCE, 0);
  }

  /**
   * Leads the hero in front of the gate and Latch to the lock.
   * @returns {boolean} `true` when both have arrived.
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
   * Turns both towards each other and hands over the shards.
   * @returns {boolean} Always `true`, the step is done at once.
   */
  trade() {
    this.character.facingLeft = false;
    this.latch.facingLeft = true;
    this.quest.deliver();
    return true;
  }

  /**
   * Turns Latch towards the lock and starts the work on it.
   * @returns {boolean} Always `true`, the step is done at once.
   */
  reachLock() {
    this.latch.facingLeft = false;
    this.latch.work();
    return true;
  }

  /**
   * Waits until Latch has finished working on the lock.
   * @returns {boolean} `true` when Latch has finished.
   */
  pickLock() {
    return !this.latch.isAttacking();
  }

  /**
   * Unlocks the gate.
   * @returns {boolean} Always `true`, the step is done at once.
   */
  unlock() {
    this.gate.unlock();
    return true;
  }

  /**
   * Waits until the gate is open.
   * @returns {boolean} `true` when the gate is open.
   */
  open() {
    return this.gate.open;
  }

  /**
   * Shows the text about the opened gate.
   * @returns {boolean} Always `true`, the step is done at once.
   */
  narrate() {
    this.quest.showOnce(this.opened);
    return true;
  }

  /**
   * Lets Latch step beside the gate.
   * @returns {boolean} `true` when Latch has arrived.
   */
  stepAside() {
    this.latch.runTo(this.gate.centerX() + SIDE_DISTANCE);
    return !this.latch.isMoving();
  }

  /**
   * Turns Latch towards the hero and shows the farewell.
   * @returns {boolean} Always `true`, the step is done at once.
   */
  farewell() {
    this.latch.facingLeft = true;
    this.quest.showOnce(this.quest.farewell);
    return true;
  }
}
