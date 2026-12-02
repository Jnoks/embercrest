import DialogBox from "./ui/dialog-box.js";

const PORTRAIT_PATH = "./assets/images/portraits/";

export default class Quest {
  /**
   * Creates the quest with its dialogs and empty progress.
   * @param {Object} data - The data of the quest from the world.
   * @param {Object} boss - The data of the boss including the texts.
   */
  constructor(data, boss) {
    this.createDialogs(data);
    this.createBossDialogs(boss);
    this.amount = data.amount;
    this.shards = 0;
    this.found = [];
    this.spawn = null;
    this.hero = "mage";
    this.changed = false;
    this.state = "new";
    this.pendingText = null;
  }

  /**
   * Creates the dialogs of the quest giver.
   * @param {Object} data - The data of the quest.
   */
  createDialogs(data) {
    const portrait = PORTRAIT_PATH + data.portrait + ".png";
    this.offer = new DialogBox(data.giver, data.offer, portrait);
    this.reminder = new DialogBox(data.giver, data.reminder, portrait);
    this.complete = new DialogBox(data.giver, data.complete, portrait);
    this.farewell = new DialogBox(data.giver, data.farewell, portrait);
  }

  /**
   * Creates the dialogs of the boss.
   * @param {Object} boss - The data of the boss.
   */
  createBossDialogs(boss) {
    const portrait = PORTRAIT_PATH + boss.portrait + ".png";
    this.bossIntro = new DialogBox(boss.name, boss.intro, portrait);
    this.bossDefeat = new DialogBox(boss.name, boss.defeat, portrait);
  }

  /** Shows the offer or the reminder when talking and starts the quest. */
  meet() {
    if (this.state === "new") this.pendingText = this.offer;
    else this.pendingText = this.reminder;
    this.pendingText.restart();
    this.state = "running";
    this.changed = true;
  }

  /** Shows the text of the boss once before the fight. */
  faceBoss() {
    this.showOnce(this.bossIntro);
  }

  /** Shows the text of the boss once after the defeat. */
  beatBoss() {
    this.showOnce(this.bossDefeat);
  }

  /**
   * Stores a text to be shown if it has not been shown yet.
   * @param {Object} text - The text box.
   */
  showOnce(text) {
    if (text.seen) return;
    text.seen = true;
    this.pendingText = text;
  }

  /**
   * Counts a collected shard and remembers its place.
   * @param {number} x - X position of the shard, serves as its id.
   */
  collect(x) {
    this.shards += 1;
    this.found.push(x);
    this.changed = true;
  }

  /**
   * Stores a checkpoint as the spawn point.
   * @param {Object} spawn - The spawn point with `x` and `y`.
   */
  reach(spawn) {
    this.spawn = spawn;
    this.changed = true;
  }

  /**
   * Returns the progress for the save.
   * @returns {Object} Collected shards, spawn point and state of the quest.
   */
  progress() {
    return { found: this.found, spawn: this.spawn, state: this.state };
  }

  /**
   * Restores the progress from a save.
   * @param {Object} progress - The saved progress.
   */
  resume(progress) {
    this.found = progress.found;
    this.spawn = progress.spawn;
    this.state = progress.state;
  }

  /**
   * Checks whether all shards are collected.
   * @returns {boolean} `true` if the amount is reached.
   */
  isComplete() {
    return this.shards === this.amount;
  }

  /** Hands over the shards and completes the quest. */
  deliver() {
    this.shards = 0;
    this.state = "done";
    this.showOnce(this.complete);
  }

  /** Resets the shards and reopens a completed quest. */
  restart() {
    this.shards = 0;
    if (this.state === "done") this.state = "running";
  }

  /**
   * Hands out the stored text and clears it.
   * @returns {Object|null} The text box or `null`.
   */
  takeText() {
    const text = this.pendingText;
    this.pendingText = null;
    return text;
  }
}
