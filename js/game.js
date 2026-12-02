import World from "./world.js";
import Keyboard from "./keyboard.js";
import Overlay from "./ui/overlay.js";
import StartScreen from "./ui/start-screen.js";
import TextBox from "./ui/text-box.js";
import Quest from "./quest.js";
import createLevel1 from "./data/level1.js";
import { TITLE, INTRO_PAGES, UI_TEXT } from "./data/story.js";
import { WORLDS } from "./data/worlds.js";
import { DIFFICULTIES } from "./data/difficulty.js";
import QuestLog from "./ui/quest-log.js";
import LoadingScreen from "./ui/loading-screen.js";
import HeroScreen from "./ui/hero-screen.js";
import DifficultyMenu from "./ui/difficulty-menu.js";
import PauseMenu from "./ui/pause-menu.js";
import ControlsScreen from "./ui/controls-screen.js";
import RoadmapScreen from "./ui/roadmap-screen.js";
import { loader } from "./loader.js";
import { sound } from "./sound.js";
import { voice } from "./voice.js";
import { loadSave, storeSave, clearSave } from "./save.js";
import { toggleFullscreen } from "./fullscreen.js";
import { isPortrait } from "./device.js";

const WORLD = WORLDS[0];

export default class Game {
  /**
   * Erstellt das Spiel, lädt den Speicherstand und startet die Spielschleife.
   * @param {Object} canvas - Das Canvas-Element, auf dem das Spiel gezeichnet
   *   wird.
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.keyboard = new Keyboard();
    this.lastTime = 0;
    this.difficulty = "easy";
    this.hero = "mage";
    this.saved = loadSave();
    this.createOverlays();
    this.createControls();
    this.newGame();
    canvas.addEventListener("click", (e) => this.click(e));
    requestAnimationFrame((time) => this.loop(time));
  }

  /** Legt den Startbildschirm und die Overlays für Game Over und Sieg an. */
  createOverlays() {
    const retry = ["tryAgain", "toStart"];
    const again = ["playAgain", "toStart"];
    this.startScreen = new StartScreen(this.saved !== null);
    this.gameOver = new Overlay(UI_TEXT.gameOver, UI_TEXT.heroDown, retry);
    this.victory = new Overlay(UI_TEXT.endTitle, UI_TEXT.thanks, again);
  }

  /**
   * Legt Ladebildschirm, Menüs und Questlog an und zeigt den Startbildschirm.
   */
  createControls() {
    this.loading = new LoadingScreen();
    this.ready = false;
    this.questLog = new QuestLog(WORLD.quest);
    this.difficultyMenu = new DifficultyMenu();
    this.heroScreen = new HeroScreen();
    this.pauseMenu = new PauseMenu();
    this.controls = new ControlsScreen();
    this.menu = this.startScreen;
    this.back = null;
    this.shown = null;
  }

  /** Beginnt ein neues Spiel mit frischer Quest, Intro und Schluss-Texten. */
  newGame() {
    this.quest = new Quest(WORLD.quest, WORLD.boss);
    this.texts = this.createTexts();
    this.finale = this.createFinale();
    this.start();
  }

  /**
   * Erstellt die Texte, die vor dem Spiel gezeigt werden.
   * @returns {TextBox[]} Intro und Ankunft in der Welt.
   */
  createTexts() {
    const intro = new TextBox(TITLE, INTRO_PAGES);
    const arrival = new TextBox(WORLD.name, WORLD.arrival);
    return [intro, arrival];
  }

  /**
   * Erstellt die Texte, die nach dem Sieg gezeigt werden.
   * @returns {TextBox[]} Abschluss der Welt, Ende der Geschichte und Roadmap.
   */
  createFinale() {
    const cleared = new TextBox(UI_TEXT.worldCleared, WORLD.cleared);
    const ending = new TextBox(TITLE, WORLD.ending);
    return [cleared, ending, new RoadmapScreen()];
  }

  /** Baut Level und Welt neu auf und startet die Musik. */
  start() {
    const level = createLevel1();
    this.quest.restart();
    this.quest.hero = this.hero;
    this.world = new World(this.canvas, this.keyboard, level, this.quest);
    this.world.applyDifficulty(DIFFICULTIES[this.difficulty]);
    this.updateBlockButton();
    sound.playMusic("forest");
  }

  /** Zeigt den Touch-Knopf für Block nur beim Knight. */
  updateBlockButton() {
    const button = document.getElementById("touch-block");
    button.hidden = this.hero !== "knight";
  }

  /**
   * Setzt am `body` die Klasse `reading`, solange ein Text offen ist, und
   * zeigt das Zahnrad nur dort, wo es eine Aufgabe hat.
   */
  updateTouchButtons() {
    document.body.classList.toggle("reading", this.isReading());
    const button = document.getElementById("touch-menu");
    button.hidden = !this.showsMenuButton();
  }

  /** Führt die Auswahl im Startbildschirm aus. */
  chooseStart() {
    const choice = this.startScreen.choice();
    sound.resume();
    if (choice === "resume") this.resume();
    else if (choice === "controls") this.openControls();
    else if (choice === "soundToggle") this.toggleSound();
    else if (choice === "fullscreen") toggleFullscreen();
    else this.menu = this.difficultyMenu;
  }

  /** Übernimmt die gewählte Schwierigkeit und öffnet die Heldenwahl. */
  chooseDifficulty() {
    this.difficulty = this.difficultyMenu.choice();
    this.menu = this.heroScreen;
  }

  /** Übernimmt den gewählten Helden und startet das Spiel. */
  takeRoad() {
    this.hero = this.heroScreen.hero();
    this.menu = null;
    this.start();
  }

  /** Setzt das Spiel mit dem Speicherstand fort. */
  resume() {
    this.difficulty = this.saved.difficulty;
    this.hero = this.saved.hero || "mage";
    this.quest.resume(this.saved);
    this.texts = [];
    this.menu = null;
    this.start();
  }

  /** Speichert Fortschritt, Schwierigkeit und Held. */
  save() {
    const progress = this.quest.progress();
    progress.difficulty = this.difficulty;
    progress.hero = this.hero;
    storeSave(progress);
    this.quest.changed = false;
  }

  /**
   * Rechnet einen Klick in Canvas-Koordinaten um und gibt ihn weiter.
   * @param {MouseEvent} e - Das Klick-Ereignis des Canvas.
   */
  click(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
    if (this.clickHud(x, y)) return;
    const overlay = this.overlay();
    if (this.isMenu(overlay) && !overlay.click(x, y)) return;
    this.confirm();
  }

  /**
   * Schaltet das Questlog um, wenn der Klick den Zähler im HUD trifft.
   * @param {number} x - X-Position des Klicks im Canvas.
   * @param {number} y - Y-Position des Klicks im Canvas.
   * @returns {boolean} `true`, wenn der Klick den Zähler getroffen hat.
   */
  clickHud(x, y) {
    if (!this.world.hud.tracker.contains(x, y)) return false;
    this.toggleLog();
    return true;
  }

  /**
   * Läuft einmal pro Frame und fordert den nächsten Frame an.
   * @param {number} time - Zeitstempel des Browsers in Millisekunden.
   */
  loop(time) {
    const delta = Math.min((time - this.lastTime) / 1000, 0.1);
    this.lastTime = time;
    if (!isPortrait()) this.step(delta);
    requestAnimationFrame((t) => this.loop(t));
  }

  /**
   * Verarbeitet Eingaben, aktualisiert Spiel oder Overlay und zeichnet.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  step(delta) {
    if (loader.isDone()) this.ready = true;
    this.handleKeys();
    this.collectText();
    this.checkEnding();
    this.updateTouchButtons();
    const overlay = this.overlay();
    if (overlay) overlay.update(delta);
    else this.world.update(delta);
    if (this.quest.changed) this.save();
    this.draw(overlay);
  }

  /** Hängt einen neuen Text der Quest an die Warteschlange. */
  collectText() {
    const text = this.quest.takeText();
    if (text) this.texts.push(text);
  }

  /**
   * Zeichnet die Welt und darüber das offene Overlay.
   * @param {Object|null} overlay - Das offene Overlay oder `null`.
   */
  draw(overlay) {
    this.world.draw();
    if (overlay) overlay.draw(this.ctx);
  }

  /** Startet nach dem Sieg einmal den Schluss mit Ton und Texten. */
  checkEnding() {
    if (!this.world.isWon() || this.finale.length === 0) return;
    sound.stopMusic();
    sound.play("win");
    clearSave();
    while (this.finale.length > 0) this.texts.push(this.finale.shift());
  }

  /** Wertet die Tasten für Bestätigen, Abbrechen, Blättern und Questlog aus. */
  handleKeys() {
    if (this.keyboard.take("confirm")) this.confirm();
    if (this.keyboard.take("cancel")) this.cancel();
    if (this.keyboard.take("menu")) this.pressMenu();
    if (this.isReading() && this.keyboard.take("attack")) this.turnPage();
    this.moveSelection();
    if (this.keyboard.take("log")) this.toggleLog();
  }

  /** Öffnet oder schließt das Questlog. */
  toggleLog() {
    if (this.menu === this.questLog) this.menu = null;
    else if (this.overlay() === null) this.openLog();
  }

  /** Füllt das Questlog mit dem Stand der Quest und öffnet es. */
  openLog() {
    this.questLog.refresh(this.quest);
    this.menu = this.questLog;
  }

  /** Bewegt die Auswahl im offenen Menü nach links oder rechts. */
  moveSelection() {
    const overlay = this.overlay();
    const opened = overlay !== this.shown && this.isMenu(overlay);
    this.shown = overlay;
    if (opened) this.keyboard.releaseAll();
    if (!this.isMenu(overlay)) return;
    if (this.keyboard.take("left")) overlay.move(-1);
    if (this.keyboard.take("right")) overlay.move(1);
  }

  /**
   * Prüft, ob ein Overlay ein Menü mit Knöpfen ist.
   * @param {Object|null} overlay - Das Overlay, das geprüft wird.
   * @returns {boolean} `true`, wenn es ein Menü ist.
   */
  isMenu(overlay) {
    const menus = [
      this.startScreen,
      this.difficultyMenu,
      this.heroScreen,
      this.pauseMenu,
      this.gameOver,
      this.victory,
    ];
    return menus.includes(overlay);
  }

  /**
   * Prüft, ob gerade ein Text offen ist.
   * @returns {boolean} `true`, solange der vorderste Text angezeigt wird.
   */
  isReading() {
    return this.overlay() === this.texts[0];
  }

  /**
   * Ermittelt, was gerade über dem Spiel liegt.
   * @returns {Object|null} Das offene Overlay oder `null` im laufenden Spiel.
   */
  overlay() {
    if (!this.ready) return this.loading;
    if (this.menu) return this.menu;
    if (this.texts.length > 0) return this.texts[0];
    if (this.world.isOver()) return this.gameOver;
    if (this.world.isWon()) return this.victory;
    return null;
  }

  /** Bestätigt im offenen Overlay: blättert im Text oder wählt im Menü. */
  confirm() {
    const overlay = this.overlay();
    if (overlay === this.loading) return;
    if (overlay === this.texts[0]) this.turnPage();
    else if (overlay) this.choose(overlay);
  }

  /**
   * Führt die Auswahl im offenen Overlay aus.
   * @param {Object} overlay - Das Overlay, in dem gewählt wurde.
   */
  choose(overlay) {
    sound.play("click");
    if (overlay === this.startScreen) this.chooseStart();
    else if (overlay === this.difficultyMenu) this.chooseDifficulty();
    else if (overlay === this.heroScreen) this.takeRoad();
    else if (overlay === this.pauseMenu) this.choosePause();
    else if (overlay === this.controls) this.menu = this.back;
    else if (overlay === this.questLog) this.menu = null;
    else this.chooseEnd(overlay);
  }

  /**
   * Führt die Auswahl nach Game Over oder Sieg aus.
   * @param {Object} overlay - Das Overlay für Game Over oder Sieg.
   */
  chooseEnd(overlay) {
    const choice = overlay.choice();
    overlay.select(0);
    if (choice === "toStart") this.toStart();
    else if (choice === "playAgain") this.newGame();
    else this.start();
  }

  /** Führt die Auswahl im Pause-Menü aus. */
  choosePause() {
    const choice = this.pauseMenu.choice();
    if (choice === "resume") this.menu = null;
    else if (choice === "controls") this.openControls();
    else if (choice === "soundToggle") this.toggleSound();
    else if (choice === "fullscreen") toggleFullscreen();
    else this.toStart();
  }

  /** Öffnet die Übersicht der Steuerung und merkt sich das Menü davor. */
  openControls() {
    this.back = this.menu;
    this.menu = this.controls;
  }

  /**
   * Blättert im offenen Text weiter und schließt ihn nach der letzten Seite.
   */
  turnPage() {
    sound.play("page");
    this.texts[0].next();
    if (this.texts[0].isDone()) this.closeText();
  }

  /** Schließt den offenen Text und stoppt die Sprachausgabe. */
  closeText() {
    this.texts.shift();
    voice.stop();
  }

  /** Geht im offenen Overlay einen Schritt zurück oder öffnet die Pause. */
  cancel() {
    const overlay = this.overlay();
    if (overlay === this.texts[0]) this.closeText();
    else if (overlay === this.controls) this.menu = this.back;
    else if (overlay === this.heroScreen) this.menu = this.difficultyMenu;
    else if (overlay === this.difficultyMenu) this.menu = this.startScreen;
    else if (overlay === this.pauseMenu) this.menu = null;
    else if (overlay === this.questLog) this.menu = null;
    else if (overlay === null) this.openPause();
  }

  /**
   * Öffnet mit dem Zahnrad im Spiel und im Dialog das Pause-Menü, in den
   * anderen Menüs geht es wie mit Esc einen Schritt zurück.
   */
  pressMenu() {
    if (this.isReading() || this.overlay() === null) this.openPause();
    else this.cancel();
  }

  /**
   * Prüft, ob das Zahnrad gerade eine Aufgabe hat. Beim Laden, im
   * Startbildschirm, bei Game Over und nach dem Sieg hat es keine.
   * @returns {boolean} `true`, wenn das Zahnrad zu sehen sein soll.
   */
  showsMenuButton() {
    const idle = [this.loading, this.startScreen, this.gameOver, this.victory];
    return !idle.includes(this.overlay());
  }

  /** Öffnet das Pause-Menü mit der Auswahl auf dem ersten Knopf. */
  openPause() {
    this.pauseMenu.select(0);
    this.menu = this.pauseMenu;
  }

  /** Kehrt zum Startbildschirm zurück und bereitet ein neues Spiel vor. */
  toStart() {
    voice.stop();
    this.saved = loadSave();
    this.startScreen = new StartScreen(this.saved !== null);
    this.menu = this.startScreen;
    this.newGame();
  }

  /** Schaltet den Ton um und stoppt beim Stummschalten die Sprachausgabe. */
  toggleSound() {
    sound.toggle();
    if (sound.muted) voice.stop();
  }
}
