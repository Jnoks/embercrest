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
   * Baut die Karte des Levels aus den Text-Karten der Bildschirme.
   * @param {string[][]} screens - Die Bildschirme, jeder als Liste von
   *   Textzeilen.
   * @param {number} height - Höhe des Canvas in Pixeln.
   */
  constructor(screens, height) {
    this.rows = this.joinScreens(screens);
    this.top = height - this.rows.length * TILE_SIZE;
  }

  /**
   * Hängt die Zeilen aller Bildschirme nebeneinander.
   * @param {string[][]} screens - Die Bildschirme.
   * @returns {string[]} Die Zeilen der ganzen Karte.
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
   * Berechnet die Breite der Karte.
   * @returns {number} Breite in Pixeln.
   */
  width() {
    return this.rows[0].length * TILE_SIZE;
  }

  /**
   * Liest das Zeichen einer Zelle, außerhalb der Karte das am Rand.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @returns {string} Das Zeichen der Zelle, Efeu zählt als Boden.
   */
  cell(column, row) {
    const line = this.rows[this.clamp(row, this.rows.length - 1)];
    const char = line[this.clamp(column, line.length - 1)];
    if (char === IVY) return GROUND;
    return char;
  }

  /**
   * Begrenzt einen Wert auf den Bereich von 0 bis `max`.
   * @param {number} value - Der Wert.
   * @param {number} max - Die obere Grenze.
   * @returns {number} Der begrenzte Wert.
   */
  clamp(value, max) {
    return Math.min(Math.max(value, 0), max);
  }

  /**
   * Prüft, ob eine Zelle zu einer Tile-Art gehört.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @param {string} kind - Das Zeichen der Art, `GROUND` oder `BACKDROP`.
   * @returns {boolean} `true`, wenn die Zelle dazugehört.
   */
  isKind(column, row, kind) {
    if (row >= this.rows.length) return true;
    const char = this.cell(column, row);
    if (char === kind) return true;
    const behind = char === GROUND && this.cell(column, row - 1) === BACKDROP;
    return kind === BACKDROP && behind;
  }

  /**
   * Prüft, ob an einem Punkt fester Boden liegt.
   * @param {number} x - X-Position in der Welt.
   * @param {number} y - Y-Position in der Welt.
   * @returns {boolean} `true`, wenn dort Boden ist.
   */
  isSolid(x, y) {
    const column = Math.floor(x / TILE_SIZE);
    const row = Math.floor((y - this.top) / TILE_SIZE);
    return this.cell(column, row) === GROUND;
  }

  /**
   * Prüft, ob die oberen Ecken einer Box im Boden stecken.
   * @param {Object} box - Die Box mit `left`, `right`, `top` und `bottom`.
   * @returns {boolean} `true`, wenn eine obere Ecke im Boden steckt.
   */
  hitsTop(box) {
    return this.isSolid(box.left, box.top) || this.isSolid(box.right, box.top);
  }

  /**
   * Prüft, ob eine Box seitlich in einer Wand steckt.
   * @param {Object} box - Die Box mit `left`, `right`, `top` und `bottom`.
   * @returns {boolean} `true`, wenn oben oder knapp über den Füßen Boden ist.
   */
  hitsWall(box) {
    const bottom = box.bottom - STEP;
    if (this.hitsTop(box)) return true;
    return this.isSolid(box.left, bottom) || this.isSolid(box.right, bottom);
  }

  /**
   * Prüft, ob eine der vier Ecken einer Box im Boden steckt.
   * @param {Object} box - Die Box mit `left`, `right`, `top` und `bottom`.
   * @returns {boolean} `true`, wenn eine Ecke im Boden steckt.
   */
  hitsRock(box) {
    const bottom = this.isSolid(box.left, box.bottom);
    return this.hitsTop(box) || bottom || this.isSolid(box.right, box.bottom);
  }

  /**
   * Prüft, ob zwischen zwei Punkten Boden die Sicht versperrt.
   * @param {Object} from - Der Startpunkt mit `x` und `y`.
   * @param {Object} to - Der Zielpunkt mit `x` und `y`.
   * @returns {boolean} `true`, wenn die Sichtlinie durch Boden geht.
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
   * Sucht den Boden, auf dem eine fallende Box landet.
   * @param {Object} box - Die Box der Figur.
   * @param {number} lastBottom - Y-Position der Füße vor der Bewegung.
   * @returns {number|null} Y-Position des Bodens oder `null`, wenn keiner
   *   erreicht wird.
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
   * Prüft, ob unter einer Box in einer Zeile eine Oberkante liegt.
   * @param {Object} box - Die Box der Figur.
   * @param {number} row - Zeile der Karte.
   * @returns {boolean} `true`, wenn links oder rechts eine Oberkante liegt.
   */
  isFloor(box, row) {
    const left = Math.floor(box.left / TILE_SIZE);
    const right = Math.floor(box.right / TILE_SIZE);
    return this.isTop(left, row) || this.isTop(right, row);
  }

  /**
   * Prüft, ob eine Zelle Boden mit freier Oberseite ist.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @returns {boolean} `true`, wenn darüber kein Boden liegt.
   */
  isTop(column, row) {
    const above = this.cell(column, row - 1);
    return this.cell(column, row) === GROUND && above !== GROUND;
  }

  /**
   * Sucht alle Zellen mit einem bestimmten Zeichen.
   * @param {string} char - Das gesuchte Zeichen.
   * @returns {Object[]} Die Fundstellen mit Spalte, Zeile und Position.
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
   * Sucht alle freien Zellen, die direkt auf Boden stehen.
   * @returns {Object[]} Die Stellen, an denen etwas stehen kann.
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
   * Beschreibt eine Zelle mit ihrer Position in der Welt.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @returns {Object} Spalte, Zeile, Mitte `x`, Oberkante `y` und Boden
   *   `floor`.
   */
  spot(column, row) {
    const x = column * TILE_SIZE + TILE_SIZE / 2;
    const y = this.top + row * TILE_SIZE;
    const floor = y + TILE_SIZE + SURFACE;
    return { column, row, x, y, floor };
  }

  /**
   * Sucht den Boden unter einer Zelle.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @returns {number} Y-Position des Bodens.
   */
  floorBelow(column, row) {
    let last = row;
    while (this.cell(column, last + 1) !== GROUND) last += 1;
    return this.spot(column, last).floor;
  }

  /**
   * Bestimmt, wie weit die Plattform um eine Zelle reicht.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @returns {Object} Linke und rechte Kante der Plattform in Pixeln.
   */
  zone(column, row) {
    let first = column;
    let last = column;
    while (this.isStand(first - 1, row)) first -= 1;
    while (this.isStand(last + 1, row)) last += 1;
    return { left: first * TILE_SIZE, right: (last + 1) * TILE_SIZE };
  }

  /**
   * Prüft, ob eine Zelle frei ist und auf Boden steht.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @returns {boolean} `true`, wenn dort etwas stehen kann.
   */
  isStand(column, row) {
    if (column < 0 || column >= this.rows[0].length) return false;
    const free = this.cell(column, row) !== GROUND;
    return free && this.cell(column, row + 1) === GROUND;
  }

  /**
   * Erstellt alle Tiles einer Art.
   * @param {string} kind - Das Zeichen der Art.
   * @returns {Tile[]} Die Tiles mit passendem Bild.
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
   * Erstellt das Tile einer Zelle.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @param {string} kind - Das Zeichen der Art.
   * @returns {Tile} Das Tile mit passendem Bild.
   */
  createTile(column, row, kind) {
    const name = this.tileName(column, row, kind);
    const x = column * TILE_SIZE;
    const y = this.top + row * TILE_SIZE;
    return new Tile(x, y, TILE_PATH + name + ".png");
  }

  /**
   * Bestimmt den Bildnamen einer Zelle aus ihren Nachbarn.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @param {string} kind - Das Zeichen der Art.
   * @returns {string} Der Name der Bilddatei ohne Endung.
   */
  tileName(column, row, kind) {
    const name = this.shape(column, row, kind) + this.side(column, row, kind);
    const corners = this.corners(column, row, kind);
    if (CORNER_TILES.includes(name + corners)) return name + corners;
    return name;
  }

  /**
   * Bestimmt die Form nach den Nachbarn darüber und darunter.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @param {string} kind - Das Zeichen der Art.
   * @returns {string} `rock`, `under`, `grass-top` oder `island`.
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
   * Bestimmt die Seite nach den Nachbarn links und rechts.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @param {string} kind - Das Zeichen der Art.
   * @returns {string} `-middle`, `-right`, `-left` oder `-single`.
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
   * Sammelt die inneren Ecken einer Zelle.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @param {string} kind - Das Zeichen der Art.
   * @returns {string} Kürzel der Ecken, zum Beispiel `-tl-br`.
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
   * Prüft, ob in einer Richtung eine innere Ecke liegt.
   * @param {number} column - Spalte der Zelle.
   * @param {number} row - Zeile der Zelle.
   * @param {string} kind - Das Zeichen der Art.
   * @param {number} dx - Richtung waagerecht: `-1` oder `1`.
   * @param {number} dy - Richtung senkrecht: `-1` oder `1`.
   * @returns {boolean} `true`, wenn beide Nachbarn dazugehören, die Diagonale
   *   aber nicht.
   */
  isCorner(column, row, kind, dx, dy) {
    const horizontal = this.isKind(column + dx, row, kind);
    const vertical = this.isKind(column, row + dy, kind);
    const diagonal = this.isKind(column + dx, row + dy, kind);
    return horizontal && vertical && !diagonal;
  }
}
