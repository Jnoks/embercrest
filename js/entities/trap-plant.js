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
   * Creates a trap plant that bites when touched.
   * @param {number} centerX - X position of the centre.
   * @param {number} y - Y position of the foot line.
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

  /** Starts the snap unless the plant is already snapping. */
  touch() {
    if (this.snapping) return;
    this.snapping = true;
    this.frameIndex = FIRST_BITE_FRAME;
    this.frameTimer = 0;
    this.img = SNAP.frames[FIRST_BITE_FRAME];
    sound.play("snap");
  }

  /**
   * Plays the snap and ends it after one run.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    if (!this.snapping) return;
    this.animate(delta);
    if (this.frameIndex === 0) this.snapping = false;
  }

  /**
   * Checks whether the plant is biting right now.
   * @returns {boolean} `true` in the frames of the bite.
   */
  isHitting() {
    return this.snapping && this.frameIndex <= LAST_BITE_FRAME;
  }
}
