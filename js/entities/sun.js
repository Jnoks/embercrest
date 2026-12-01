import DrawableObject from "./drawable-object.js";
import SpriteAnimation from "../sprite-animation.js";

const SUN_PATH = "./assets/images/forest/background/";
const SUN_SIZE = 128;
const SUN_X = 700;
const HIDDEN_Y = 220;
const RISE = 196;

export default class Sun extends DrawableObject {
  /**
   * Erstellt die Sonne, die aufgeht, wenn der Regen nachlässt.
   * @param {Object} rain - Der Regen, nach dem sich die Sonne richtet.
   */
  constructor(rain) {
    super(SUN_X, HIDDEN_Y, SUN_SIZE, SUN_SIZE);
    this.rain = rain;
    this.setAnimation(new SpriteAnimation(SUN_PATH, "sun", 4, 0.15));
  }

  /**
   * Animiert die Sonne und hebt sie, je weniger es regnet.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    this.animate(delta);
    this.y = HIDDEN_Y - (1 - this.rain.amount) * RISE;
  }

  /**
   * Bleibt leer, die Sonne steht fest am Himmel.
   * @param {number} cameraX - X-Position der Kamera.
   */
  scrollTo(cameraX) {}
}
