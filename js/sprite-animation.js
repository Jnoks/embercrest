import { loader } from "./loader.js";

export default class SpriteAnimation {
  /**
   * Loads the frames of an animation and remembers its speed.
   * @param {string} folder - Folder of the figure.
   * @param {string} name - Name of the animation, also subfolder and file name.
   * @param {number} count - Number of frames.
   * @param {number} frameDuration - Duration of one frame in seconds.
   * @param {Object} [options] - Further settings.
   * @param {number} [options.loopPause] - Pause after one run in seconds.
   * @param {boolean} [options.loop] - `false` if the animation stops at its
   *   end.
   * @param {number} [options.padding] - Empty margin around the figure in the
   *   image in pixels.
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
   * Loads the numbered images of an animation.
   * @param {string} folder - Folder of the figure.
   * @param {string} name - Name of the animation.
   * @param {number} count - Number of frames.
   * @returns {HTMLImageElement[]} The frames in their order.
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
   * Calculates the duration of one run.
   * @returns {number} Duration in seconds.
   */
  cycleDuration() {
    return this.frames.length * this.frameDuration;
  }
}
