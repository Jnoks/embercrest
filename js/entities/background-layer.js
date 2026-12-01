import DrawableObject from "./drawable-object.js";

export default class BackgroundLayer extends DrawableObject {
  /**
   * Erstellt eine Ebene des Hintergrunds, die langsamer wandert als die Kamera.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Obere Kante in Pixeln.
   * @param {string} imagePath - Pfad der Bilddatei.
   * @param {number} parallax - Anteil der Kamerabewegung, den die Ebene
   *   mitmacht, bei 0 steht sie still.
   */
  constructor(x, y, imagePath, parallax) {
    super(x, y, 960, 540);
    this.loadImage(imagePath);
    this.parallax = parallax;
    this.scroll = 0;
  }

  /**
   * Verschiebt die Ebene passend zur Kamera.
   * @param {number} cameraX - X-Position der Kamera.
   */
  scrollTo(cameraX) {
    this.scroll = cameraX * this.parallax;
  }

  /**
   * Zeichnet das Bild zweimal nebeneinander, damit es nahtlos durchläuft.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    const offset = (this.x - this.scroll) % this.width;
    this.drawAt(ctx, offset);
    this.drawAt(ctx, offset + this.width);
  }
}
