import { loader } from "./loader.js";

export default class SpriteAnimation {
  /**
   * Lädt die Frames einer Animation und merkt sich ihr Tempo.
   * @param {string} folder - Ordner der Figur.
   * @param {string} name - Name der Animation, zugleich Unterordner und
   *   Dateiname.
   * @param {number} count - Anzahl der Frames.
   * @param {number} frameDuration - Dauer eines Frames in Sekunden.
   * @param {Object} [options] - Weitere Einstellungen.
   * @param {number} [options.loopPause] - Pause nach einem Durchlauf in
   *   Sekunden.
   * @param {boolean} [options.loop] - `false`, wenn die Animation am Ende
   *   stehen bleibt.
   * @param {number} [options.padding] - Leerer Rand um die Figur im Bild in
   *   Pixeln.
   */
  constructor(
    folder,
    name,
    count,
    frameDuration,
    { loopPause = 0, loop = true, padding = 0 } = {},
  ) {
    this.frames = this.loadFrames(folder, name, count);
    this.frameDuration = frameDuration;
    this.loopPause = loopPause;
    this.loop = loop;
    this.padding = padding;
  }

  /**
   * Lädt die nummerierten Bilder einer Animation.
   * @param {string} folder - Ordner der Figur.
   * @param {string} name - Name der Animation.
   * @param {number} count - Anzahl der Frames.
   * @returns {HTMLImageElement[]} Die Frames in ihrer Reihenfolge.
   */
  loadFrames(folder, name, count) {
    const frames = [];
    for (let i = 1; i <= count; i++) {
      const path = `${folder}${name}/${name}${i}.png`;
      frames.push(loader.createImage(path));
    }
    return frames;
  }

  /**
   * Berechnet die Dauer eines Durchlaufs.
   * @returns {number} Dauer in Sekunden.
   */
  cycleDuration() {
    return this.frames.length * this.frameDuration;
  }
}
