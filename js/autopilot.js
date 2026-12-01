export default class Autopilot {
  /** Erstellt eine Steuerung ohne gedrückte Tasten für Szenen ohne Spieler. */
  constructor() {
    this.left = false;
    this.right = false;
    this.jump = false;
    this.attack = false;
  }

  /**
   * Meldet immer, dass keine Taste gedrückt ist.
   * @returns {boolean} Immer `false`.
   */
  take() {
    return false;
  }
}
