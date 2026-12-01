import BackgroundLayer from "./background-layer.js";

export default class CloudLayer extends BackgroundLayer {
  /**
   * Erstellt eine Wolken-Ebene, die von selbst nach links zieht.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Obere Kante in Pixeln.
   * @param {string} imagePath - Pfad der Bilddatei.
   * @param {number} parallax - Anteil der Kamerabewegung, den die Ebene
   *   mitmacht.
   * @param {number} speed - Tempo der Wolken in Pixeln pro Sekunde.
   */
  constructor(x, y, imagePath, parallax, speed) {
    super(x, y, imagePath, parallax);
    this.speed = speed;
  }

  /**
   * Lässt die Wolken nach links ziehen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    this.x -= this.speed * delta;
  }
}
