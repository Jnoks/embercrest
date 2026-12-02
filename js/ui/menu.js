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
  /** Creates an empty menu without buttons. */
  constructor() {
    this.buttons = [];
    this.choices = [];
    this.selected = 0;
    this.toggle = null;
    this.screenToggle = null;
  }

  /**
   * Selects a button and highlights it.
   * @param {number} index - Position of the button in the list.
   */
  select(index) {
    this.selected = index;
    for (let i = 0; i < this.buttons.length; i++) {
      this.buttons[i].selected = i === index;
    }
  }

  /**
   * Moves the selection and jumps back to the start at the end.
   * @param {number} step - Step: `-1` to the left, `1` to the right.
   */
  move(step) {
    const count = this.buttons.length;
    this.select((this.selected + step + count) % count);
  }

  /**
   * Selects the button that was clicked.
   * @param {number} x - X position of the click.
   * @param {number} y - Y position of the click.
   * @returns {boolean} `true` if a button was hit.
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
   * Creates the buttons for `choices` in a centred row.
   * @param {number} y - Top edge of the buttons.
   * @returns {Button[]} The buttons in the order of `choices`.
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
   * Adds the toggle for the sound and, if possible, the one for fullscreen.
   * @param {number} y - Top edge of the toggles.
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
   * Adds the toggle for fullscreen.
   * @param {number} y - Top edge of the toggle.
   */
  addScreenToggle(y) {
    const text = UI_TEXT.fullscreen;
    this.screenToggle = new Toggle(SCREEN_X, y, text, false, SCREEN_WIDTH);
    this.buttons.push(this.screenToggle);
    this.choices.push("fullscreen");
  }

  /**
   * Syncs the toggles with sound and fullscreen and moves them.
   * @param {number} delta - Time since the last frame in seconds.
   */
  updateToggle(delta) {
    this.toggle.on = !sound.muted;
    this.toggle.update(delta);
    if (this.screenToggle) this.updateScreenToggle(delta);
  }

  /**
   * Syncs the toggle for fullscreen and moves it.
   * @param {number} delta - Time since the last frame in seconds.
   */
  updateScreenToggle(delta) {
    this.screenToggle.on = isFullscreen();
    this.screenToggle.update(delta);
  }

  /**
   * Returns what is currently selected.
   * @returns {string} The key of the selected button.
   */
  choice() {
    return this.choices[this.selected];
  }
}
