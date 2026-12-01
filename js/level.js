export default class Level {
  /**
   * Übernimmt alle Teile eines Levels aus den Level-Daten.
   * @param {Object} data - Die Level-Daten mit Karte, Figuren und Objekten.
   */
  constructor(data) {
    this.width = data.width;
    this.groundY = data.groundY;
    this.map = data.map;
    this.backgroundLayers = data.backgroundLayers;
    this.tiles = data.tiles;
    this.scene = data.scene;
    this.rain = data.rain;
    this.setFigures(data);
    this.setObjects(data);
  }

  /**
   * Übernimmt Gegner, Boss, Tor und Latch.
   * @param {Object} data - Die Level-Daten.
   */
  setFigures(data) {
    this.enemies = data.enemies;
    this.boss = data.boss;
    this.gate = data.gate;
    this.latch = data.latch;
  }

  /**
   * Übernimmt Shards, Herzen, Kontrollpunkte und Fallen.
   * @param {Object} data - Die Level-Daten.
   */
  setObjects(data) {
    this.shards = data.shards;
    this.hearts = data.hearts;
    this.checkpoints = data.checkpoints;
    this.traps = data.traps;
  }
}
