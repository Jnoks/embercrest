import Tile, { TILE_SIZE } from "./entities/tile.js";

const TILE_PATH = "./assets/images/forest/tiles/";
const SURFACE = 6;
const STEP = 8;
const VIEW_STEP = 16;
const CORNER_TILES = [
  "rock-middle-tl",
  "rock-middle-tr",
  "rock-middle-bl",
  "rock-middle-br",
  "rock-middle-tl-bl",
  "rock-middle-tr-br",
];

export const GROUND = "#";
export const BACKDROP = "%";
export const IVY = "&";
const AIR = ".";

export default class TileMap {
  /**
   * Builds the map of the level from the text maps of the screens.
   * @param {string[][]} screens - The screens, each as a list of text lines.
   * @param {number} height - Height of the canvas in pixels.
   */
  constructor(screens, height) {
    this.rows = this.joinScreens(screens);
    this.top = height - this.rows.length * TILE_SIZE;
  }

  /**
   * Joins the rows of all screens side by side.
   * @param {string[][]} screens - The screens.
   * @returns {string[]} The rows of the whole map.
   */
  joinScreens(screens) {
    const rows = [];
    for (let row = 0; row < screens[0].length; row++) {
      let line = "";
      for (let i = 0; i < screens.length; i++) line += screens[i][row];
      rows.push(line);
    }
    return rows;
  }

  /**
   * Calculates the width of the map.
   * @returns {number} Width in pixels.
   */
  width() {
    return this.rows[0].length * TILE_SIZE;
  }

  /**
   * Reads the symbol of a cell, outside the map the one at the edge.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @returns {string} The symbol of the cell, ivy counts as ground.
   */
  cell(column, row) {
    const line = this.rows[this.clamp(row, this.rows.length - 1)];
    const char = line[this.clamp(column, line.length - 1)];
    if (char === IVY) return GROUND;
    return char;
  }

  /**
   * Limits a value to the range from 0 to `max`.
   * @param {number} value - The value.
   * @param {number} max - The upper limit.
   * @returns {number} The limited value.
   */
  clamp(value, max) {
    return Math.min(Math.max(value, 0), max);
  }

  /**
   * Checks whether a cell belongs to a tile kind.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @param {string} kind - The symbol of the kind, `GROUND` or `BACKDROP`.
   * @returns {boolean} `true` if the cell belongs to it.
   */
  isKind(column, row, kind) {
    if (row >= this.rows.length) return true;
    const char = this.cell(column, row);
    if (char === kind) return true;
    const behind = char === GROUND && this.cell(column, row - 1) === BACKDROP;
    return kind === BACKDROP && behind;
  }

  /**
   * Checks whether there is solid ground at a point.
   * @param {number} x - X position in the world.
   * @param {number} y - Y position in the world.
   * @returns {boolean} `true` if there is ground.
   */
  isSolid(x, y) {
    const column = Math.floor(x / TILE_SIZE);
    const row = Math.floor((y - this.top) / TILE_SIZE);
    return this.cell(column, row) === GROUND;
  }

  /**
   * Checks whether the top corners of a box are stuck in the ground.
   * @param {Object} box - The box with `left`, `right`, `top` and `bottom`.
   * @returns {boolean} `true` if a top corner is stuck in the ground.
   */
  hitsTop(box) {
    return this.isSolid(box.left, box.top) || this.isSolid(box.right, box.top);
  }

  /**
   * Checks whether a box is stuck sideways in a wall.
   * @param {Object} box - The box with `left`, `right`, `top` and `bottom`.
   * @returns {boolean} `true` if there is ground at the top or just above the
   *   feet.
   */
  hitsWall(box) {
    const bottom = box.bottom - STEP;
    if (this.hitsTop(box)) return true;
    return this.isSolid(box.left, bottom) || this.isSolid(box.right, bottom);
  }

  /**
   * Checks whether one of the four corners of a box is stuck in the ground.
   * @param {Object} box - The box with `left`, `right`, `top` and `bottom`.
   * @returns {boolean} `true` if a corner is stuck in the ground.
   */
  hitsRock(box) {
    const bottom = this.isSolid(box.left, box.bottom);
    return this.hitsTop(box) || bottom || this.isSolid(box.right, box.bottom);
  }

  /**
   * Checks whether ground blocks the view between two points.
   * @param {Object} from - The start point with `x` and `y`.
   * @param {Object} to - The end point with `x` and `y`.
   * @returns {boolean} `true` if the line of sight passes through ground.
   */
  blocksView(from, to) {
    const distanceX = to.x - from.x;
    const distanceY = to.y - from.y;
    const longest = Math.max(Math.abs(distanceX), Math.abs(distanceY));
    const steps = Math.ceil(longest / VIEW_STEP);
    for (let i = 1; i < steps; i++) {
      const x = from.x + (distanceX * i) / steps;
      const y = from.y + (distanceY * i) / steps;
      if (this.isSolid(x, y)) return true;
    }
    return false;
  }

  /**
   * Looks for the floor on which a falling box lands.
   * @param {Object} box - The box of the figure.
   * @param {number} lastBottom - Y position of the feet before the move.
   * @returns {number|null} Y position of the floor, or `null` if none is
   *   reached.
   */
  floorUnder(box, lastBottom) {
    const start = lastBottom - STEP - SURFACE - this.top;
    const end = box.bottom - SURFACE - this.top;
    const last = Math.floor(end / TILE_SIZE);
    for (let row = Math.ceil(start / TILE_SIZE); row <= last; row++) {
      if (this.isFloor(box, row)) return this.top + row * TILE_SIZE + SURFACE;
    }
    return null;
  }

  /**
   * Checks whether there is a top edge under a box in a row.
   * @param {Object} box - The box of the figure.
   * @param {number} row - Row of the map.
   * @returns {boolean} `true` if there is a top edge on the left or right.
   */
  isFloor(box, row) {
    const left = Math.floor(box.left / TILE_SIZE);
    const right = Math.floor(box.right / TILE_SIZE);
    return this.isTop(left, row) || this.isTop(right, row);
  }

  /**
   * Checks whether a cell is ground with a free top side.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @returns {boolean} `true` if there is no ground above it.
   */
  isTop(column, row) {
    const above = this.cell(column, row - 1);
    return this.cell(column, row) === GROUND && above !== GROUND;
  }

  /**
   * Looks for all cells with a certain symbol.
   * @param {string} char - The symbol to look for.
   * @returns {Object[]} The spots with column, row and position.
   */
  spots(char) {
    const spots = [];
    for (let row = 0; row < this.rows.length; row++) {
      for (let column = 0; column < this.rows[row].length; column++) {
        if (this.rows[row][column] === char) spots.push(this.spot(column, row));
      }
    }
    return spots;
  }

  /**
   * Looks for all free cells that stand directly on ground.
   * @returns {Object[]} The places where something can stand.
   */
  stands() {
    const spots = [];
    for (let row = 0; row < this.rows.length; row++) {
      for (let column = 0; column < this.rows[row].length; column++) {
        const free = this.rows[row][column] === AIR;
        if (free && this.isStand(column, row)) {
          spots.push(this.spot(column, row));
        }
      }
    }
    return spots;
  }

  /**
   * Describes a cell with its position in the world.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @returns {Object} Column, row, centre `x`, top edge `y` and floor `floor`.
   */
  spot(column, row) {
    const x = column * TILE_SIZE + TILE_SIZE / 2;
    const y = this.top + row * TILE_SIZE;
    const floor = y + TILE_SIZE + SURFACE;
    return { column, row, x, y, floor };
  }

  /**
   * Looks for the floor under a cell.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @returns {number} Y position of the floor.
   */
  floorBelow(column, row) {
    let last = row;
    while (this.cell(column, last + 1) !== GROUND) last += 1;
    return this.spot(column, last).floor;
  }

  /**
   * Determines how far the platform around a cell reaches.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @returns {Object} Left and right edge of the platform in pixels.
   */
  zone(column, row) {
    let first = column;
    let last = column;
    while (this.isStand(first - 1, row)) first -= 1;
    while (this.isStand(last + 1, row)) last += 1;
    return { left: first * TILE_SIZE, right: (last + 1) * TILE_SIZE };
  }

  /**
   * Checks whether a cell is free and stands on ground.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @returns {boolean} `true` if something can stand there.
   */
  isStand(column, row) {
    if (column < 0 || column >= this.rows[0].length) return false;
    const free = this.cell(column, row) !== GROUND;
    return free && this.cell(column, row + 1) === GROUND;
  }

  /**
   * Creates all tiles of one kind.
   * @param {string} kind - The symbol of the kind.
   * @returns {Tile[]} The tiles with the matching image.
   */
  createTiles(kind) {
    const tiles = [];
    for (let row = 0; row < this.rows.length; row++) {
      for (let column = 0; column < this.rows[row].length; column++) {
        if (this.isKind(column, row, kind)) {
          tiles.push(this.createTile(column, row, kind));
        }
      }
    }
    return tiles;
  }

  /**
   * Creates the tile of a cell.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @param {string} kind - The symbol of the kind.
   * @returns {Tile} The tile with the matching image.
   */
  createTile(column, row, kind) {
    const name = this.tileName(column, row, kind);
    const x = column * TILE_SIZE;
    const y = this.top + row * TILE_SIZE;
    return new Tile(x, y, TILE_PATH + name + ".png");
  }

  /**
   * Determines the image name of a cell from its neighbours.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @param {string} kind - The symbol of the kind.
   * @returns {string} The name of the image file without extension.
   */
  tileName(column, row, kind) {
    const name = this.shape(column, row, kind) + this.side(column, row, kind);
    const corners = this.corners(column, row, kind);
    if (CORNER_TILES.includes(name + corners)) return name + corners;
    return name;
  }

  /**
   * Determines the shape by the neighbours above and below.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @param {string} kind - The symbol of the kind.
   * @returns {string} `rock`, `under`, `grass-top` or `island`.
   */
  shape(column, row, kind) {
    const above = this.isKind(column, row - 1, kind);
    const below = this.isKind(column, row + 1, kind);
    if (above && below) return "rock";
    if (above) return "under";
    if (below) return "grass-top";
    return "island";
  }

  /**
   * Determines the side by the neighbours on the left and right.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @param {string} kind - The symbol of the kind.
   * @returns {string} `-middle`, `-right`, `-left` or `-single`.
   */
  side(column, row, kind) {
    const left = this.isKind(column - 1, row, kind);
    const right = this.isKind(column + 1, row, kind);
    if (left && right) return "-middle";
    if (left) return "-right";
    if (right) return "-left";
    return "-single";
  }

  /**
   * Collects the inner corners of a cell.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @param {string} kind - The symbol of the kind.
   * @returns {string} Abbreviations of the corners, for example `-tl-br`.
   */
  corners(column, row, kind) {
    let corners = "";
    if (this.isCorner(column, row, kind, -1, -1)) corners += "-tl";
    if (this.isCorner(column, row, kind, 1, -1)) corners += "-tr";
    if (this.isCorner(column, row, kind, -1, 1)) corners += "-bl";
    if (this.isCorner(column, row, kind, 1, 1)) corners += "-br";
    return corners;
  }

  /**
   * Checks whether there is an inner corner in one direction.
   * @param {number} column - Column of the cell.
   * @param {number} row - Row of the cell.
   * @param {string} kind - The symbol of the kind.
   * @param {number} dx - Horizontal direction: `-1` or `1`.
   * @param {number} dy - Vertical direction: `-1` or `1`.
   * @returns {boolean} `true` if both neighbours belong to it but the diagonal
   *   does not.
   */
  isCorner(column, row, kind, dx, dy) {
    const horizontal = this.isKind(column + dx, row, kind);
    const vertical = this.isKind(column, row + dy, kind);
    const diagonal = this.isKind(column + dx, row + dy, kind);
    return horizontal && vertical && !diagonal;
  }
}
