const KEY_MAP = {
  KeyA: "left",
  KeyD: "right",
  Space: "attack",
  KeyW: "jump",
  KeyS: "block",
  KeyE: "talk",
  Enter: "confirm",
  Escape: "cancel",
  KeyQ: "log",
};

const TOUCH_KEYS = ["jump", "attack", "block", "talk", "menu"];
const PAD_EVENTS = ["touchstart", "touchmove", "touchend", "touchcancel"];

export default class Keyboard {
  /** Resets all keys and registers the listeners for keyboard and touch. */
  constructor() {
    this.releaseAll();
    this.steering = null;
    window.addEventListener("keydown", (e) => this.handleKey(e, true));
    window.addEventListener("keyup", (e) => this.handleKey(e, false));
    window.addEventListener("blur", () => this.releaseAll());
    for (let i = 0; i < TOUCH_KEYS.length; i++) {
      this.bindTouch(TOUCH_KEYS[i]);
    }
    this.bindPad();
    this.bindMenu();
  }

  /**
   * Connects a touch button with its key.
   * @param {string} flag - Name of the key, for example `jump`.
   */
  bindTouch(flag) {
    const button = document.getElementById("touch-" + flag);
    button.addEventListener("touchstart", (e) => this.touch(e, flag, true));
    button.addEventListener("touchend", (e) => this.touch(e, flag, false));
    button.addEventListener("touchcancel", (e) => this.touch(e, flag, false));
  }

  /**
   * Remembers whether a touch button is pressed.
   * @param {TouchEvent} e - The touch event of the button.
   * @param {string} flag - Name of the key.
   * @param {boolean} pressed - `true` on press, `false` on release.
   */
  touch(e, flag, pressed) {
    e.preventDefault();
    this[flag] = pressed;
  }

  /** Registers the touch events of the pad with the two arrows. */
  bindPad() {
    const pad = document.getElementById("touch-pad");
    for (let i = 0; i < PAD_EVENTS.length; i++) {
      pad.addEventListener(PAD_EVENTS[i], (e) => this.steer(e, pad));
    }
  }

  /**
   * Sets the walking direction by where the fingers are on the pad.
   * @param {Object} e - The touch event of the pad.
   * @param {HTMLElement} pad - The pad with the two arrows.
   */
  steer(e, pad) {
    e.preventDefault();
    const direction = this.findDirection(e.touches, pad);
    if (direction === this.steering) return;
    this.steering = direction;
    this.left = direction === "left";
    this.right = direction === "right";
  }

  /**
   * Finds out on which half of the pad a finger lies.
   * @param {Object} touches - The list of all fingers touching the screen.
   * @param {HTMLElement} pad - The pad with the two arrows.
   * @returns {string|null} `left`, `right`, or `null` if no finger is on the
   *   pad.
   */
  findDirection(touches, pad) {
    const box = pad.getBoundingClientRect();
    const center = box.left + box.width / 2;
    let direction = null;
    for (let i = 0; i < touches.length; i++) {
      const onPad = pad.contains(touches[i].target);
      if (onPad) direction = this.sideOf(touches[i].clientX, center);
    }
    return direction;
  }

  /**
   * Determines on which side of the centre a point lies.
   * @param {number} x - X position of the finger.
   * @param {number} center - X position of the centre of the pad.
   * @returns {string} `left` or `right`.
   */
  sideOf(x, center) {
    if (x < center) return "left";
    return "right";
  }

  /** Makes the gear clickable with the mouse as well. */
  bindMenu() {
    const button = document.getElementById("touch-menu");
    button.addEventListener("click", () => this.clickMenu(button));
  }

  /**
   * Remembers the click on the gear and takes the focus away from it, so that
   * the keys keep going to the game.
   * @param {HTMLElement} button - The gear.
   */
  clickMenu(button) {
    this.menu = true;
    button.blur();
  }

  /**
   * Translates a key of the keyboard into its action.
   * @param {KeyboardEvent} e - The keyboard event.
   * @param {boolean} pressed - `true` on press, `false` on release.
   */
  handleKey(e, pressed) {
    const flag = KEY_MAP[e.code];
    if (!flag) return;
    e.preventDefault();
    if (e.repeat) return;
    this[flag] = pressed;
  }

  /**
   * Reads a key and resets it.
   * @param {string} flag - Name of the key.
   * @returns {boolean} `true` if the key was pressed.
   */
  take(flag) {
    const pressed = this[flag];
    this[flag] = false;
    return pressed;
  }

  /** Sets all keys to not pressed. */
  releaseAll() {
    this.left = false;
    this.right = false;
    this.jump = false;
    this.attack = false;
    this.block = false;
    this.talk = false;
    this.confirm = false;
    this.cancel = false;
    this.menu = false;
    this.log = false;
  }
}
