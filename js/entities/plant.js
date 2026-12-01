import DrawableObject from "./drawable-object.js";

const PLANT_PATH = "./assets/images/forest/plants/";

export default class Plant extends DrawableObject {
  /**
   * Erstellt eine Pflanze der Landschaft.
   * @param {number} centerX - X-Position der Mitte.
   * @param {number} y - Obere Kante in Pixeln.
   * @param {Object} kind - Die Art mit Bildname und Maßen.
   * @param {number} number - Nummer des Bildes dieser Art.
   */
  constructor(centerX, y, kind, number) {
    super(centerX - kind.width / 2, y, kind.width, kind.height);
    this.loadImage(PLANT_PATH + kind.name + number + ".png");
  }
}
