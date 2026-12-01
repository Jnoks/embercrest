import Trap from "./trap.js";
import SpriteAnimation from "../sprite-animation.js";
import { sound } from "../sound.js";

const PLANT_PATH = "./assets/images/trap-plant/";
const PLANT_SIZE = 128;
const FIRST_BITE_FRAME = 1;
const LAST_BITE_FRAME = 4;
const SNAP = new SpriteAnimation(PLANT_PATH, "snap", 6, 0.09);

export default class TrapPlant extends Trap {
  /**
   * Erstellt eine Schnapp-Pflanze, die bei Berührung zubeißt.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} y - Y-Position der Fußlinie.
   */
  constructor(centerX, y) {
    super(centerX - PLANT_SIZE / 2, y, PLANT_SIZE, PLANT_SIZE);
    this.anchorY = 97;
    this.hitboxWidth = 80;
    this.hitboxHeight = 50;
    this.damage = 15;
    this.snapping = false;
    this.setAnimation(SNAP);
  }

  /** Startet das Zuschnappen, wenn die Pflanze nicht schon schnappt. */
  touch() {
    if (this.snapping) return;
    this.snapping = true;
    this.frameIndex = FIRST_BITE_FRAME;
    this.frameTimer = 0;
    this.img = SNAP.frames[FIRST_BITE_FRAME];
    sound.play("snap");
  }

  /**
   * Spielt das Zuschnappen ab und beendet es nach einem Durchlauf.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    if (!this.snapping) return;
    this.animate(delta);
    if (this.frameIndex === 0) this.snapping = false;
  }

  /**
   * Prüft, ob die Pflanze gerade zubeißt.
   * @returns {boolean} `true` in den Frames des Bisses.
   */
  isHitting() {
    return this.snapping && this.frameIndex <= LAST_BITE_FRAME;
  }
}
