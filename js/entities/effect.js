import DrawableObject from "./drawable-object.js";

export default class Effect extends DrawableObject {
  /**
   * Erstellt einen Effekt, der eine Animation einmal abspielt.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} centerY - Y-Position der Mitte.
   * @param {number} size - Kantenlänge des Bildes in Pixeln.
   * @param {Object} animation - Die Animation des Effekts.
   */
  constructor(centerX, centerY, size, animation) {
    super(centerX - size / 2, centerY, size, size);
    this.anchorY = size / 2;
    this.done = false;
    this.setAnimation(animation);
  }

  /**
   * Spielt die Animation ab und entfernt den Effekt am Ende.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    this.animate(delta);
    if (this.isAnimationFinished()) this.done = true;
  }
}
