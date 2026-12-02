import DrawableObject from "./drawable-object.js";

const PLANT_PATH = "./assets/images/forest/plants/";

export default class Plant extends DrawableObject {
  /**
   * Creates a plant of the landscape.
   * @param {number} centerX - X position of the centre.
   * @param {number} y - Top edge in pixels.
   * @param {Object} kind - The kind with image name and size.
   * @param {number} number - Number of the image of this kind.
   */
  constructor(centerX, y, kind, number) {
    super(centerX - kind.width / 2, y, kind.width, kind.height);
    this.loadImage(PLANT_PATH + kind.name + number + ".png");
  }
}
