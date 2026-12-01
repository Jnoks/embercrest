import DialogBox from "./ui/dialog-box.js";

const PORTRAIT_PATH = "./assets/images/portraits/";

export default class Quest {
  /**
   * Erstellt die Quest mit ihren Dialogen und leerem Fortschritt.
   * @param {Object} data - Die Daten der Quest aus der Welt.
   * @param {Object} boss - Die Daten des Bosses mit seinen Texten.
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
   * Erstellt die Dialoge des Auftraggebers.
   * @param {Object} data - Die Daten der Quest.
   */
  createDialogs(data) {
    const portrait = PORTRAIT_PATH + data.portrait + ".png";
    this.offer = new DialogBox(data.giver, data.offer, portrait);
    this.reminder = new DialogBox(data.giver, data.reminder, portrait);
    this.complete = new DialogBox(data.giver, data.complete, portrait);
    this.farewell = new DialogBox(data.giver, data.farewell, portrait);
  }

  /**
   * Erstellt die Dialoge des Bosses.
   * @param {Object} boss - Die Daten des Bosses.
   */
  createBossDialogs(boss) {
    const portrait = PORTRAIT_PATH + boss.portrait + ".png";
    this.bossIntro = new DialogBox(boss.name, boss.intro, portrait);
    this.bossDefeat = new DialogBox(boss.name, boss.defeat, portrait);
  }

  /**
   * Zeigt beim Gespräch das Angebot oder die Erinnerung und startet die Quest.
   */
  meet() {
    if (this.state === "new") this.pendingText = this.offer;
    else this.pendingText = this.reminder;
    this.pendingText.restart();
    this.state = "running";
    this.changed = true;
  }

  /** Zeigt einmal den Text des Bosses vor dem Kampf. */
  faceBoss() {
    this.showOnce(this.bossIntro);
  }

  /** Zeigt einmal den Text des Bosses nach seiner Niederlage. */
  beatBoss() {
    this.showOnce(this.bossDefeat);
  }

  /**
   * Merkt einen Text zum Anzeigen vor, wenn er noch nicht gezeigt wurde.
   * @param {Object} text - Das Textfenster.
   */
  showOnce(text) {
    if (text.seen) return;
    text.seen = true;
    this.pendingText = text;
  }

  /**
   * Zählt einen gesammelten Shard und merkt sich seine Stelle.
   * @param {number} x - X-Position des Shards, dient als Kennung.
   */
  collect(x) {
    this.shards += 1;
    this.found.push(x);
    this.changed = true;
  }

  /**
   * Speichert einen Kontrollpunkt als Startpunkt.
   * @param {Object} spawn - Der Startpunkt mit `x` und `y`.
   */
  reach(spawn) {
    this.spawn = spawn;
    this.changed = true;
  }

  /**
   * Gibt den Fortschritt für den Speicherstand zurück.
   * @returns {Object} Gesammelte Shards, Startpunkt und Zustand der Quest.
   */
  progress() {
    return { found: this.found, spawn: this.spawn, state: this.state };
  }

  /**
   * Übernimmt den Fortschritt aus einem Speicherstand.
   * @param {Object} progress - Der gespeicherte Fortschritt.
   */
  resume(progress) {
    this.found = progress.found;
    this.spawn = progress.spawn;
    this.state = progress.state;
  }

  /**
   * Prüft, ob alle Shards gesammelt sind.
   * @returns {boolean} `true`, wenn die Anzahl erreicht ist.
   */
  isComplete() {
    return this.shards === this.amount;
  }

  /** Gibt die Shards ab und schließt die Quest ab. */
  deliver() {
    this.shards = 0;
    this.state = "done";
    this.showOnce(this.complete);
  }

  /** Setzt die Shards zurück und öffnet eine abgeschlossene Quest wieder. */
  restart() {
    this.shards = 0;
    if (this.state === "done") this.state = "running";
  }

  /**
   * Gibt den vorgemerkten Text heraus und leert die Vormerkung.
   * @returns {Object|null} Das Textfenster oder `null`.
   */
  takeText() {
    const text = this.pendingText;
    this.pendingText = null;
    return text;
  }
}
