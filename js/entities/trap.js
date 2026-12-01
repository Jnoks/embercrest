import MovableObject from "./movable-object.js";

export default class Trap extends MovableObject {
  /**
   * Erstellt eine Falle, die Position der Figur bekommt sie von der Welt.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Y-Position der Fußlinie.
   * @param {number} width - Breite des Bildes in Pixeln.
   * @param {number} height - Höhe des Bildes in Pixeln.
   */
  constructor(x, y, width, height) {
    super(x, y, width, height);
    this.damage = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.done = false;
  }

  /** Bleibt leer, nur manche Fallen reagieren auf eine Berührung. */
  touch() {}

  /**
   * Gibt an, ob die Falle gerade Schaden macht.
   * @returns {boolean} Immer `false`, die Unterklassen entscheiden das selbst.
   */
  isHitting() {
    return false;
  }
}
