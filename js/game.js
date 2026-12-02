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
   * Creates the game, loads the save and starts the game loop.
   * @param {Object} canvas - The canvas element the game is drawn on.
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

  /** Creates the start screen and the overlays for game over and victory. */
  createOverlays() {
    const retry = ["tryAgain", "toStart"];
    const again = ["playAgain", "toStart"];
    this.startScreen = new StartScreen(this.saved !== null);
    this.gameOver = new Overlay(UI_TEXT.gameOver, UI_TEXT.heroDown, retry);
    this.victory = new Overlay(UI_TEXT.endTitle, UI_TEXT.thanks, again);
  }

  /**
   * Creates the loading screen, the menus and the quest log and shows the start
   * screen.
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

  /** Begins a new game with a fresh quest, intro and closing texts. */
  newGame() {
    this.quest = new Quest(WORLD.quest, WORLD.boss);
    this.texts = this.createTexts();
    this.finale = this.createFinale();
    this.start();
  }

  /**
   * Creates the texts that are shown before the game.
   * @returns {TextBox[]} Intro and arrival in the world.
   */
  createTexts() {
    const intro = new TextBox(TITLE, INTRO_PAGES);
    const arrival = new TextBox(WORLD.name, WORLD.arrival);
    return [intro, arrival];
  }

  /**
   * Creates the texts that are shown after the victory.
   * @returns {TextBox[]} Completion of the world, end of the story and roadmap.
   */
  createFinale() {
    const cleared = new TextBox(UI_TEXT.worldCleared, WORLD.cleared);
    const ending = new TextBox(TITLE, WORLD.ending);
    return [cleared, ending, new RoadmapScreen()];
  }

  /** Rebuilds level and world and starts the music. */
  start() {
    const level = createLevel1();
    this.quest.restart();
    this.quest.hero = this.hero;
    this.world = new World(this.canvas, this.keyboard, level, this.quest);
    this.world.applyDifficulty(DIFFICULTIES[this.difficulty]);
    this.updateBlockButton();
    sound.playMusic("forest");
  }

  /** Shows the touch button for block only for the knight. */
  updateBlockButton() {
    const button = document.getElementById("touch-block");
    button.hidden = this.hero !== "knight";
  }

  /**
   * Sets the class `overlay` on the `body` while a menu or a text is open and
   * shows the gear only where it has a job.
   */
  updateTouchButtons() {
    document.body.classList.toggle("overlay", this.overlay() !== null);
    const button = document.getElementById("touch-menu");
    button.hidden = !this.showsMenuButton();
  }

  /** Carries out the choice on the start screen. */
  chooseStart() {
    const choice = this.startScreen.choice();
    sound.resume();
    if (choice === "resume") this.resume();
    else if (choice === "controls") this.openControls();
    else if (choice === "soundToggle") this.toggleSound();
    else if (choice === "fullscreen") toggleFullscreen();
    else this.menu = this.difficultyMenu;
  }

  /** Stores the chosen difficulty and opens the hero selection. */
  chooseDifficulty() {
    this.difficulty = this.difficultyMenu.choice();
    this.menu = this.heroScreen;
  }

  /** Stores the chosen hero and starts the game. */
  takeRoad() {
    this.hero = this.heroScreen.hero();
    this.menu = null;
    this.start();
  }

  /** Continues the game from the save. */
  resume() {
    this.difficulty = this.saved.difficulty;
    this.hero = this.saved.hero || "mage";
    this.quest.resume(this.saved);
    this.texts = [];
    this.menu = null;
    this.start();
  }

  /** Saves progress, difficulty and hero. */
  save() {
    const progress = this.quest.progress();
    progress.difficulty = this.difficulty;
    progress.hero = this.hero;
    storeSave(progress);
    this.quest.changed = false;
  }

  /**
   * Converts a click to canvas coordinates and passes it on.
   * @param {MouseEvent} e - The click event of the canvas.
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
   * Toggles the quest log when the click hits the counter in the HUD.
   * @param {number} x - X position of the click in the canvas.
   * @param {number} y - Y position of the click in the canvas.
   * @returns {boolean} `true` if the click hit the counter.
   */
  clickHud(x, y) {
    if (!this.world.hud.tracker.contains(x, y)) return false;
    this.toggleLog();
    return true;
  }

  /**
   * Runs once per frame and requests the next frame.
   * @param {number} time - Timestamp of the browser in milliseconds.
   */
  loop(time) {
    const delta = Math.min((time - this.lastTime) / 1000, 0.1);
    this.lastTime = time;
    if (!isPortrait()) this.step(delta);
    requestAnimationFrame((t) => this.loop(t));
  }

  /**
   * Handles input, updates the game or the overlay and draws.
   * @param {number} delta - Time since the last frame in seconds.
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

  /** Appends a new text of the quest to the queue. */
  collectText() {
    const text = this.quest.takeText();
    if (text) this.texts.push(text);
  }

  /**
   * Draws the world and the open overlay on top of it.
   * @param {Object|null} overlay - The open overlay or `null`.
   */
  draw(overlay) {
    this.world.draw();
    if (overlay) overlay.draw(this.ctx);
  }

  /** Starts the ending once after the victory, with sound and texts. */
  checkEnding() {
    if (!this.world.isWon() || this.finale.length === 0) return;
    sound.stopMusic();
    sound.play("win");
    clearSave();
    while (this.finale.length > 0) this.texts.push(this.finale.shift());
  }

  /** Evaluates the keys for confirm, cancel, page turning and quest log. */
  handleKeys() {
    if (this.keyboard.take("confirm")) this.confirm();
    if (this.keyboard.take("cancel")) this.cancel();
    if (this.keyboard.take("menu")) this.pressMenu();
    if (this.isReading() && this.keyboard.take("attack")) this.turnPage();
    this.moveSelection();
    if (this.keyboard.take("log")) this.toggleLog();
  }

  /** Opens or closes the quest log. */
  toggleLog() {
    if (this.menu === this.questLog) this.menu = null;
    else if (this.overlay() === null) this.openLog();
  }

  /** Fills the quest log with the state of the quest and opens it. */
  openLog() {
    this.questLog.refresh(this.quest);
    this.menu = this.questLog;
  }

  /** Moves the selection in the open menu to the left or right. */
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
   * Checks whether an overlay is a menu with buttons.
   * @param {Object|null} overlay - The overlay to check.
   * @returns {boolean} `true` if it is a menu.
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
   * Checks whether a text is open right now.
   * @returns {boolean} `true` while the frontmost text is shown.
   */
  isReading() {
    return this.overlay() === this.texts[0];
  }

  /**
   * Finds out what currently lies on top of the game.
   * @returns {Object|null} The open overlay, or `null` while the game is
   *   running.
   */
  overlay() {
    if (!this.ready) return this.loading;
    if (this.menu) return this.menu;
    if (this.texts.length > 0) return this.texts[0];
    if (this.world.isOver()) return this.gameOver;
    if (this.world.isWon()) return this.victory;
    return null;
  }

  /**
   * Confirms in the open overlay: turns the page in a text or chooses in a
   * menu.
   */
  confirm() {
    const overlay = this.overlay();
    if (overlay === this.loading) return;
    if (overlay === this.texts[0]) this.turnPage();
    else if (overlay) this.choose(overlay);
  }

  /**
   * Carries out the choice in the open overlay.
   * @param {Object} overlay - The overlay in which the choice was made.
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
   * Carries out the choice after game over or victory.
   * @param {Object} overlay - The overlay for game over or victory.
   */
  chooseEnd(overlay) {
    const choice = overlay.choice();
    overlay.select(0);
    if (choice === "toStart") this.toStart();
    else if (choice === "playAgain") this.newGame();
    else this.start();
  }

  /** Carries out the choice in the pause menu. */
  choosePause() {
    const choice = this.pauseMenu.choice();
    if (choice === "resume") this.menu = null;
    else if (choice === "controls") this.openControls();
    else if (choice === "soundToggle") this.toggleSound();
    else if (choice === "fullscreen") toggleFullscreen();
    else this.toStart();
  }

  /** Opens the overview of the controls and remembers the menu before it. */
  openControls() {
    this.back = this.menu;
    this.menu = this.controls;
  }

  /** Turns the page in the open text and closes it after the last page. */
  turnPage() {
    sound.play("page");
    this.texts[0].next();
    if (this.texts[0].isDone()) this.closeText();
  }

  /** Closes the open text and stops the voice. */
  closeText() {
    this.texts.shift();
    voice.stop();
  }

  /** Goes one step back in the open overlay or opens the pause menu. */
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
   * Opens the pause menu with the gear in the game and in a dialog. In the
   * other menus it goes one step back, like Esc.
   */
  pressMenu() {
    if (this.isReading() || this.overlay() === null) this.openPause();
    else this.cancel();
  }

  /**
   * Checks whether the gear has a job right now. It has none while loading, on
   * the start screen, at game over and after the victory.
   * @returns {boolean} `true` if the gear should be visible.
   */
  showsMenuButton() {
    const idle = [this.loading, this.startScreen, this.gameOver, this.victory];
    return !idle.includes(this.overlay());
  }

  /** Opens the pause menu with the selection on the first button. */
  openPause() {
    this.pauseMenu.select(0);
    this.menu = this.pauseMenu;
  }

  /** Returns to the start screen and prepares a new game. */
  toStart() {
    voice.stop();
    this.saved = loadSave();
    this.startScreen = new StartScreen(this.saved !== null);
    this.menu = this.startScreen;
    this.newGame();
  }

  /** Toggles the sound and stops the voice when muting. */
  toggleSound() {
    sound.toggle();
    if (sound.muted) voice.stop();
  }
}
