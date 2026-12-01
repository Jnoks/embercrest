const WIDTH = 960;
const HEIGHT = 540;
const COUNT = 130;
const COLOR = "rgba(214, 232, 255, 0.35)";
const FALL_SPEED = 600;
const DRIFT_SPEED = 80;
const STOP_TIME = 2;

export default class Rain {
  /** Erstellt den Regen mit zufällig verteilten Tropfen. */
  constructor() {
    this.amount = 1;
    this.stopping = false;
    this.drops = [];
    for (let i = 0; i < COUNT; i++) {
      this.drops.push(this.createDrop());
    }
  }

  /**
   * Erstellt einen Tropfen an einer zufälligen Stelle.
   * @returns {Object} Der Tropfen mit `x`, `y` und `length`.
   */
  createDrop() {
    return {
      x: Math.random() * WIDTH,
      y: Math.random() * HEIGHT,
      length: Math.round(10 + Math.random() * 8),
    };
  }

  /** Lässt den Regen langsam aufhören. */
  stop() {
    this.stopping = true;
  }

  /**
   * Dünnt den Regen aus, wenn er aufhört, und bewegt alle Tropfen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  update(delta) {
    this.thinOut(delta);
    for (let i = 0; i < this.drops.length; i++) {
      this.moveDrop(this.drops[i], delta);
    }
  }

  /**
   * Verringert die Menge des Regens, sobald er aufhören soll.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  thinOut(delta) {
    if (!this.stopping) return;
    this.amount = Math.max(this.amount - delta / STOP_TIME, 0);
  }

  /**
   * Lässt einen Tropfen schräg fallen und setzt ihn am Rand wieder ein.
   * @param {Object} drop - Der Tropfen.
   * @param {number} delta - Vergangene Zeit seit dem letzten Frame in Sekunden.
   */
  moveDrop(drop, delta) {
    drop.y += FALL_SPEED * delta;
    drop.x -= DRIFT_SPEED * delta;
    if (drop.y > HEIGHT) drop.y -= HEIGHT + 2 * drop.length;
    if (drop.x < 0) drop.x += WIDTH;
  }

  /**
   * Zeichnet so viele Tropfen, wie es gerade regnet.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   */
  draw(ctx) {
    const visible = this.drops.length * this.amount;
    ctx.fillStyle = COLOR;
    for (let i = 0; i < visible; i++) {
      this.drawDrop(ctx, this.drops[i]);
    }
  }

  /**
   * Zeichnet einen Tropfen als zwei versetzte Striche.
   * @param {CanvasRenderingContext2D} ctx - Der 2D-Kontext des Canvas.
   * @param {Object} drop - Der Tropfen.
   */
  drawDrop(ctx, drop) {
    const x = Math.round(drop.x);
    const y = Math.round(drop.y);
    ctx.fillRect(x, y, 2, drop.length);
    ctx.fillRect(x - 2, y + drop.length, 2, drop.length);
  }
}
