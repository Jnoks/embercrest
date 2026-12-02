export default class Autopilot {
  /** Creates controls with no key pressed, for scenes without a player. */
  constructor() {
    this.left = false;
    this.right = false;
    this.jump = false;
    this.attack = false;
  }

  /**
   * Always reports that no key is pressed.
   * @returns {boolean} Always `false`.
   */
  take() {
    return false;
  }
}
