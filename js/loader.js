const RETRIES = 3;

export default class Loader {
  /** Creates the counter for loaded images. */
  constructor() {
    this.total = 0;
    this.loaded = 0;
  }

  /**
   * Creates an image and counts it as soon as it has loaded.
   * @param {string} path - Path of the image file.
   * @returns {HTMLImageElement} The image that is loading.
   */
  createImage(path) {
    const img = new Image();
    this.total += 1;
    img.addEventListener("load", () => this.count());
    this.load(img, path, RETRIES);
    return img;
  }

  /**
   * Starts loading an image and sets what happens if it fails.
   * @param {HTMLImageElement} img - The image to load.
   * @param {string} path - Path of the image file.
   * @param {number} retries - Attempts that are left after a failure.
   */
  load(img, path, retries) {
    img.onerror = () => this.retry(img, path, retries);
    img.src = path;
  }

  /**
   * Loads a failed image again. The source is removed first: Safari only
   * fetches the file again after that, and drawing a failed image would stop
   * the game. With no attempt left the image counts as done, so that loading
   * does not hang.
   * @param {HTMLImageElement} img - The image that failed to load.
   * @param {string} path - Path of the image file.
   * @param {number} retries - Attempts that are left.
   */
  retry(img, path, retries) {
    img.removeAttribute("src");
    if (retries === 0) this.count();
    else this.load(img, path, retries - 1);
  }

  /** Counts an image that has finished loading. */
  count() {
    this.loaded += 1;
  }

  /**
   * Checks whether all images have loaded.
   * @returns {boolean} `true` if nothing is loading anymore.
   */
  isDone() {
    return this.loaded === this.total;
  }
}

export const loader = new Loader();
