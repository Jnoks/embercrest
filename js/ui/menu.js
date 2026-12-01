import Button from "./button.js";
import Toggle from "./toggle.js";
import { UI_TEXT } from "../data/story.js";
import { sound } from "../sound.js";
import { CAN_FULLSCREEN, isFullscreen } from "../fullscreen.js";

const CENTER_X = 480;
const BUTTON_STEP = 184;
const SOUND_X = 372;
const SCREEN_X = 556;
const SCREEN_WIDTH = 192;

export default class Menu {
  /** Erstellt ein leeres Menü ohne Knöpfe. */
  constructor() {
    this.buttons = [];
    this.choices = [];
    this.selected = 0;
    this.toggle = null;
    this.screenToggle = null;
  }

  /**
   * Wählt einen Knopf aus und hebt ihn hervor.
   * @param {number} index - Stelle des Knopfs in der Liste.
   */
  select(index) {
    this.selected = index;
    for (let i = 0; i < this.buttons.length; i++) {
      this.buttons[i].selected = i === index;
    }
  }

  /**
   * Bewegt die Auswahl und springt am Ende wieder an den Anfang.
   * @param {number} step - Schrittweite: `-1` nach links, `1` nach rechts.
   */
  move(step) {
    const count = this.buttons.length;
    this.select((this.selected + step + count) % count);
  }

  /**
   * Wählt den Knopf aus, auf den geklickt wurde.
   * @param {number} x - X-Position des Klicks.
   * @param {number} y - Y-Position des Klicks.
   * @returns {boolean} `true`, wenn ein Knopf getroffen wurde.
   */
  click(x, y) {
    for (let i = 0; i < this.buttons.length; i++) {
      if (this.buttons[i].contains(x, y)) {
        this.select(i);
        return true;
      }
    }
    return false;
  }

  /**
   * Erstellt die Knöpfe zu `choices` in einer zentrierten Reihe.
   * @param {number} y - Obere Kante der Knöpfe.
   * @returns {Button[]} Die Knöpfe in der Reihenfolge von `choices`.
   */
  createButtons(y) {
    const buttons = [];
    const count = this.choices.length;
    const left = CENTER_X - ((count - 1) * BUTTON_STEP) / 2;
    for (let i = 0; i < count; i++) {
      const text = UI_TEXT[this.choices[i]];
      buttons.push(new Button(left + i * BUTTON_STEP, y, text));
    }
    return buttons;
  }

  /**
   * Fügt den Schalter für den Ton hinzu und, wenn möglich, den für das
   * Vollbild.
   * @param {number} y - Obere Kante der Schalter.
   */
  addToggle(y) {
    const text = UI_TEXT.soundToggle;
    let x = CENTER_X;
    if (CAN_FULLSCREEN) x = SOUND_X;
    this.toggle = new Toggle(x, y, text, !sound.muted);
    this.buttons.push(this.toggle);
    this.choices.push("soundToggle");
    if (CAN_FULLSCREEN) this.addScreenToggle(y);
  }

  /**
   * Fügt den Schalter für das Vollbild hinzu.
   * @param {number} y - Obere Kante des Schalters.
   */
  addScreenToggle(y) {
    const text = UI_TEXT.fullscreen;
    this.screenToggle = new Toggle(SCREEN_X, y, text, false, SCREEN_WIDTH);
    this.buttons.push(this.screenToggle);
    this.choices.push("fullscreen");
  }

  /**
   * Gleicht die Schalter mit Ton und Vollbild ab und bewegt sie.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateToggle(delta) {
    this.toggle.on = !sound.muted;
    this.toggle.update(delta);
    if (this.screenToggle) this.updateScreenToggle(delta);
  }

  /**
   * Gleicht den Schalter für das Vollbild ab und bewegt ihn.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  updateScreenToggle(delta) {
    this.screenToggle.on = isFullscreen();
    this.screenToggle.update(delta);
  }

  /**
   * Gibt zurück, was gerade ausgewählt ist.
   * @returns {string} Der Schlüssel des ausgewählten Knopfs.
   */
  choice() {
    return this.choices[this.selected];
  }
}
