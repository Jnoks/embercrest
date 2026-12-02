import HudImage from "./hud-image.js";
import Label, { TITLE_COLOR, SHADOW_COLOR } from "./label.js";
import Button from "./button.js";
import Key from "./key.js";
import DialogBox from "./dialog-box.js";
import Figure from "../entities/figure.js";
import { HEROES, UI_TEXT } from "../data/story.js";

const BACKGROUND = "./assets/images/ui/start-background.png";
const PORTRAIT_PATH = "./assets/images/hud/portrait-";
const CENTER_X = 480;
const HERO_Y = 498;
const DIM_COLOR = "rgba(0, 0, 0, 0.35)";
const FADED = 0.4;

export default class HeroScreen {
  /** Creates the hero selection with both figures and their cards. */
  constructor() {
    this.background = new HudImage(0, 0, 960, 540, BACKGROUND);
    this.figures = [
      new Figure("mage", 14, 440, HERO_Y),
      new Figure("knight", 12, 500, HERO_Y),
    ];
    this.cards = [this.createCard(HEROES[0]), this.createCard(HEROES[1])];
    this.button = new Button(CENTER_X, 262, UI_TEXT.confirmHero);
    this.parts = this.createParts();
    this.selected = 0;
  }

  /**
   * Creates the card of a hero with portrait and description.
   * @param {Object} hero - The data of the hero from `HEROES`.
   * @returns {DialogBox} The card without key hints.
   */
  createCard(hero) {
    const portrait = PORTRAIT_PATH + hero.id + ".png";
    const card = new DialogBox(hero.name, [hero.description], portrait);
    card.hints = [];
    return card;
  }

  /**
   * Creates title, hint, keys and the button to confirm.
   * @returns {Object[]} The fixed parts of the screen.
   */
  createParts() {
    const title = UI_TEXT.chooseHero;
    const hint = UI_TEXT.chooseHeroHint;
    return [
      new Label(title, CENTER_X, 36, 32, TITLE_COLOR, SHADOW_COLOR),
      new Label(hint, CENTER_X, 236, 16, "white", SHADOW_COLOR),
      new Key(368, 440, "A"),
      new Key(552, 440, "D"),
      this.button,
    ];
  }

  /**
   * Returns the chosen hero.
   * @returns {string} `mage` or `knight`.
   */
  hero() {
    return HEROES[this.selected].id;
  }

  /**
   * Selects a hero and shows its card from the beginning.
   * @param {number} index - Position of the hero in `HEROES`.
   */
  select(index) {
    if (index === this.selected) return;
    this.selected = index;
    this.cards[index].restart();
  }

  /**
   * Switches to the other hero.
   * @param {number} step - Step: `-1` to the left, `1` to the right.
   */
  move(step) {
    const count = this.cards.length;
    this.select((this.selected + step + count) % count);
  }

  /**
   * Selects a hero with a click on the left or right.
   * @param {number} x - X position of the click.
   * @param {number} y - Y position of the click.
   * @returns {boolean} `true` if the button to confirm was hit.
   */
  click(x, y) {
    if (this.button.contains(x, y)) return true;
    if (x < CENTER_X) this.select(0);
    else this.select(1);
    return false;
  }

  /**
   * Updates the card of the chosen hero and both figures.
   * @param {number} delta - Time since the last frame in seconds.
   */
  update(delta) {
    this.cards[this.selected].update(delta);
    for (let i = 0; i < this.figures.length; i++) {
      this.figures[i].update(delta);
    }
  }

  /**
   * Draws background, figures, card and the fixed parts.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   */
  draw(ctx) {
    this.background.draw(ctx);
    for (let i = 0; i < this.figures.length; i++) this.drawFigure(ctx, i);
    ctx.fillStyle = DIM_COLOR;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    this.cards[this.selected].draw(ctx);
    for (let i = 0; i < this.parts.length; i++) this.parts[i].draw(ctx);
  }

  /**
   * Draws a figure, the one not chosen paler.
   * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
   * @param {number} index - Position of the figure.
   */
  drawFigure(ctx, index) {
    ctx.save();
    if (index !== this.selected) ctx.globalAlpha = FADED;
    this.figures[index].draw(ctx);
    ctx.restore();
  }
}
