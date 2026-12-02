export default class Level {
  /**
   * Stores all parts of a level from the level data.
   * @param {Object} data - The level data with map, figures and objects.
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
   * Stores enemies, boss, gate and Latch.
   * @param {Object} data - The level data.
   */
  setFigures(data) {
    this.enemies = data.enemies;
    this.boss = data.boss;
    this.gate = data.gate;
    this.latch = data.latch;
  }

  /**
   * Stores shards, hearts, checkpoints and traps.
   * @param {Object} data - The level data.
   */
  setObjects(data) {
    this.shards = data.shards;
    this.hearts = data.hearts;
    this.checkpoints = data.checkpoints;
    this.traps = data.traps;
  }
}
