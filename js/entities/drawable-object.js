import { loader } from "../loader.js";

export default class DrawableObject {
  /**
   * Erstellt ein Objekt, das ein Bild an einer Position zeichnet.
   * @param {number} x - Linke Kante in Pixeln.
   * @param {number} y - Y-Position: die Oberkante, bei Figuren die Fußlinie.
   * @param {number} width - Breite in Pixeln.
   * @param {number} height - Höhe in Pixeln.
   */
  constructor(x, y, width, height) {
    this.img = null;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.anchorY = 0;
    this.anchorX = width / 2;
    this.facingLeft = false;
    this.frameIndex = 0;
    this.frameTimer = 0;
    this.currentAnimation = null;
  }

  /**
   * Lädt ein einzelnes Bild für das Objekt.
   * @param {string} path - Pfad der Bilddatei.
   */
  loadImage(path) {
    this.img = loader.createImage(path);
  }

  /**
   * Wechselt die Animation und beginnt sie von vorn.
   * @param {Object} animation - Die neue Animation.
   */
  setAnimation(animation) {
    if (this.currentAnimation === animation) return;
    this.currentAnimation = animation;
    this.frameIndex = 0;
    this.frameTimer = 0;
    this.img = animation.frames[0];
  }

  /**
   * Schaltet nach Ablauf der Frame-Dauer zum nächsten Frame.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  animate(delta) {
    if (this.isAnimationFinished()) return;
    this.frameTimer += delta;
    if (this.frameTimer >= this.currentAnimation.frameDuration) {
      this.frameTimer -= this.currentAnimation.frameDuration;
      this.frameIndex =
        (this.frameIndex + 1) % this.currentAnimation.frames.length;
      this.img = this.currentAnimation.frames[this.frameIndex];
      if (this.frameIndex === 0)
        this.frameTimer -= this.currentAnimation.loopPause;
    }
  }

  /**
   * Prüft, ob eine Animation ohne Schleife ihr letztes Frame erreicht hat.
   * @returns {boolean} `true`, wenn die Animation am Ende steht.
   */
  isAnimationFinished() {
    const lastIndex = this.currentAnimation.frames.length - 1;
    return !this.currentAnimation.loop && this.frameIndex === lastIndex;
  }

  /**
   * Gibt den leeren Rand der aktuellen Animation zurück.
   * @returns {number} Rand in Pixeln, ohne Animation 0.
   */
  framePadding() {
    if (!this.currentAnimation) return 0;
    return this.currentAnimation.padding;
  }

  /**
   * Zeichnet das Objekt an seiner Position.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    this.drawAt(ctx, this.x);
  }

  /**
   * Draws the object at an x position, mirrored when it faces left. An image
   * that failed to load is skipped, because drawing it would stop the game.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   * @param {number} x - Left edge to draw at.
   */
  drawAt(ctx, x) {
    if (!this.img || this.img.naturalWidth === 0) return;
    const padding = this.framePadding();
    const top = this.y - this.anchorY - padding;
    const width = this.width + padding * 2;
    const height = this.height + padding * 2;
    ctx.save();
    ctx.translate(Math.round(x), 0);
    if (this.facingLeft) this.mirror(ctx);
    ctx.drawImage(this.img, -padding, top, width, height);
    ctx.restore();
  }

  /**
   * Spiegelt die Zeichnung um die Mitte der Figur.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  mirror(ctx) {
    ctx.translate(2 * this.anchorX, 0);
    ctx.scale(-1, 1);
  }

  /**
   * Bleibt leer, Unterklassen bewegen sich hier.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {}
}
