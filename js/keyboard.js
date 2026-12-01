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
  /**
   * Setzt alle Tasten zurück und meldet die Listener für Tastatur und Touch an.
   */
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
   * Verbindet einen Touch-Knopf mit seiner Taste.
   * @param {string} flag - Name der Taste, zum Beispiel `jump`.
   */
  bindTouch(flag) {
    const button = document.getElementById("touch-" + flag);
    button.addEventListener("touchstart", (e) => this.touch(e, flag, true));
    button.addEventListener("touchend", (e) => this.touch(e, flag, false));
    button.addEventListener("touchcancel", (e) => this.touch(e, flag, false));
  }

  /**
   * Merkt sich, ob ein Touch-Knopf gedrückt ist.
   * @param {TouchEvent} e - Das Touch-Ereignis des Knopfs.
   * @param {string} flag - Name der Taste.
   * @param {boolean} pressed - `true` beim Drücken, `false` beim Loslassen.
   */
  touch(e, flag, pressed) {
    e.preventDefault();
    this[flag] = pressed;
  }

  /** Meldet die Touch-Ereignisse des Pads mit den beiden Pfeilen an. */
  bindPad() {
    const pad = document.getElementById("touch-pad");
    for (let i = 0; i < PAD_EVENTS.length; i++) {
      pad.addEventListener(PAD_EVENTS[i], (e) => this.steer(e, pad));
    }
  }

  /**
   * Setzt die Laufrichtung nach der Lage der Finger auf dem Pad.
   * @param {Object} e - Das Touch-Ereignis des Pads.
   * @param {HTMLElement} pad - Das Pad mit den beiden Pfeilen.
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
   * Ermittelt, auf welcher Hälfte des Pads ein Finger liegt.
   * @param {Object} touches - Die Liste aller Finger, die den Bildschirm
   *   berühren.
   * @param {HTMLElement} pad - Das Pad mit den beiden Pfeilen.
   * @returns {string|null} `left`, `right` oder `null`, wenn kein Finger auf
   *   dem Pad liegt.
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
   * Bestimmt, auf welcher Seite der Mitte ein Punkt liegt.
   * @param {number} x - X-Position des Fingers.
   * @param {number} center - X-Position der Mitte des Pads.
   * @returns {string} `left` oder `right`.
   */
  sideOf(x, center) {
    if (x < center) return "left";
    return "right";
  }

  /** Macht das Zahnrad auch mit der Maus klickbar. */
  bindMenu() {
    const button = document.getElementById("touch-menu");
    button.addEventListener("click", () => this.clickMenu(button));
  }

  /**
   * Merkt sich den Klick auf das Zahnrad und nimmt ihm den Fokus, damit die
   * Tasten weiter an das Spiel gehen.
   * @param {HTMLElement} button - Das Zahnrad.
   */
  clickMenu(button) {
    this.menu = true;
    button.blur();
  }

  /**
   * Übersetzt eine Taste der Tastatur in ihre Aktion.
   * @param {KeyboardEvent} e - Das Tastatur-Ereignis.
   * @param {boolean} pressed - `true` beim Drücken, `false` beim Loslassen.
   */
  handleKey(e, pressed) {
    const flag = KEY_MAP[e.code];
    if (!flag) return;
    e.preventDefault();
    if (e.repeat) return;
    this[flag] = pressed;
  }

  /**
   * Liest eine Taste aus und setzt sie zurück.
   * @param {string} flag - Name der Taste.
   * @returns {boolean} `true`, wenn die Taste gedrückt war.
   */
  take(flag) {
    const pressed = this[flag];
    this[flag] = false;
    return pressed;
  }

  /** Setzt alle Tasten auf nicht gedrückt. */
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
