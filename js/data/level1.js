import Level from "../level.js";
import Goblin from "../entities/goblin.js";
import GoblinChief from "../entities/goblin-chief.js";
import Ent from "../entities/ent.js";
import Dino from "../entities/dino.js";
import Spider from "../entities/spider.js";
import Mosquito from "../entities/mosquito.js";
import Beholder from "../entities/beholder.js";
import BackgroundLayer from "../entities/background-layer.js";
import CloudLayer from "../entities/cloud-layer.js";
import TileMap, { BACKDROP, GROUND } from "../tile-map.js";
import Boss from "../entities/boss.js";
import Gate from "../entities/gate.js";
import Npc from "../entities/npc.js";
import EmberShard from "../entities/ember-shard.js";
import Heart from "../entities/heart.js";
import Checkpoint from "../entities/checkpoint.js";
import TrapPlant from "../entities/trap-plant.js";
import FallingSpike from "../entities/falling-spike.js";
import { TILE_SIZE } from "../entities/tile.js";
import GateScene from "../gate-scene.js";
import Rain from "../entities/rain.js";
import Sun from "../entities/sun.js";
import { SHOUTS } from "./story.js";
import { WORLDS } from "./worlds.js";
import { LEVEL1_SCREENS } from "./level1-map.js";
import { TREES, BUSHES, VINES } from "./plants.js";
import { createPlants, createIvy, createTufts } from "./plants.js";

const BACKGROUND_PATH = "./assets/images/forest/background/";
const GROUND_Y = 482;
const LEVEL_HEIGHT = 540;
const SHARD_HEIGHT = 30;
const PIT_SHIFT = 24;
const WALKERS = [
  { char: "g", type: Goblin },
  { char: "k", type: GoblinChief },
  { char: "e", type: Ent },
  { char: "d", type: Dino },
  { char: "p", type: Spider },
];
const FLYERS = [
  { char: "m", type: Mosquito },
  { char: "o", type: Beholder },
];

/**
 * Creates everything that belongs to the landscape, ordered from back to front.
 * @param {TileMap} map - The map of the level.
 * @param {Gate} gate - The gate.
 * @param {Npc} latch - The NPC Latch.
 * @returns {Object[]} Background rock, gate, trees, floor, ivy, vines, bushes
 *   and Latch.
 */
function createTiles(map, gate, latch) {
  const backdrop = map.createTiles(BACKDROP);
  const trees = createPlants(map, TREES);
  const ground = map.createTiles(GROUND);
  const ivy = createIvy(map);
  const vines = createPlants(map, VINES);
  const bushes = createPlants(map, BUSHES).concat(createTufts(map));
  return backdrop.concat([gate], trees, ground, ivy, vines, bushes, [latch]);
}

/**
 * Creates the layers of the background from back to front.
 * @param {Rain} rain - The rain the sun follows.
 * @returns {Object[]} Sky, sun, clouds, mountains and trees.
 */
function createBackground(rain) {
  const path = BACKGROUND_PATH;
  return [
    new BackgroundLayer(0, 0, path + "sky.png", 0),
    new Sun(rain),
    new CloudLayer(0, 0, path + "clouds-back-layer2.png", 0.1, 15),
    new CloudLayer(0, 0, path + "clouds-back-layer1.png", 0.15, 10),
    new BackgroundLayer(0, 0, path + "mountains.png", 0.3),
    new CloudLayer(0, 0, path + "clouds-small.png", 0.5, 20),
    new BackgroundLayer(0, 0, path + "trees.png", 0.8),
  ];
}

/**
 * Creates an object for every occurrence of a symbol in the map.
 * @param {TileMap} map - The map of the level.
 * @param {string} char - The symbol in the map.
 * @param {Function} create - Function that builds an object from a spot.
 * @returns {Object[]} The created objects.
 */
function createObjects(map, char, create) {
  const objects = [];
  const spots = map.spots(char);
  for (let i = 0; i < spots.length; i++) {
    objects.push(create(spots[i], map));
  }
  return objects;
}

/**
 * Creates the enemies of one kind that walk on the ground.
 * @param {TileMap} map - The map of the level.
 * @param {Object} kind - The kind with its symbol `char` and class `type`.
 * @returns {Object[]} The enemies, each with its platform as its zone.
 */
function createWalkers(map, kind) {
  const walkers = [];
  const spots = map.spots(kind.char);
  for (let i = 0; i < spots.length; i++) {
    const walker = new kind.type(spots[i].x, spots[i].floor);
    walker.setZone(map.zone(spots[i].column, spots[i].row));
    walkers.push(walker);
  }
  return walkers;
}

/**
 * Creates the enemies of one kind that fly.
 * @param {TileMap} map - The map of the level.
 * @param {Object} kind - The kind with its symbol `char` and class `type`.
 * @returns {Object[]} The flying enemies.
 */
function createFlyers(map, kind) {
  const flyers = [];
  const spots = map.spots(kind.char);
  for (let i = 0; i < spots.length; i++) {
    flyers.push(new kind.type(spots[i].x, spots[i].y + TILE_SIZE / 2));
  }
  return flyers;
}

/**
 * Creates all enemies of the level and appends the boss.
 * @param {TileMap} map - The map of the level.
 * @param {Boss} boss - The boss.
 * @returns {Object[]} All enemies, the boss last.
 */
function createEnemies(map, boss) {
  let enemies = [];
  for (let i = 0; i < WALKERS.length; i++) {
    enemies = enemies.concat(createWalkers(map, WALKERS[i]));
  }
  for (let i = 0; i < FLYERS.length; i++) {
    enemies = enemies.concat(createFlyers(map, FLYERS[i]));
  }
  return enemies.concat([boss]);
}

/**
 * Creates an Ember Shard above the floor.
 * @param {Object} spot - The spot in the map.
 * @returns {EmberShard} The shard.
 */
function createShard(spot) {
  return new EmberShard(spot.x, spot.floor - SHARD_HEIGHT);
}

/**
 * Creates a heart in the centre of a cell.
 * @param {Object} spot - The spot in the map.
 * @returns {Heart} The heart.
 */
function createHeart(spot) {
  return new Heart(spot.x, spot.y + TILE_SIZE / 2);
}

/**
 * Creates a checkpoint on the floor.
 * @param {Object} spot - The spot in the map.
 * @returns {Checkpoint} The checkpoint.
 */
function createCheckpoint(spot) {
  return new Checkpoint(spot.x, spot.floor);
}

/**
 * Creates a trap plant and moves it to the centre of its pit.
 * @param {Object} spot - The spot in the map.
 * @param {TileMap} map - The map of the level.
 * @returns {TrapPlant} The trap plant.
 */
function createTrapPlant(spot, map) {
  const zone = map.zone(spot.column, spot.row);
  const middle = (zone.left + zone.right) / 2;
  let x = spot.x + Math.sign(middle - spot.x) * PIT_SHIFT;
  if (zone.right - zone.left === 2 * TILE_SIZE) x = middle;
  return new TrapPlant(x, spot.floor);
}

/**
 * Creates a rock spike that falls down to the floor below it.
 * @param {Object} spot - The spot in the map.
 * @param {TileMap} map - The map of the level.
 * @returns {FallingSpike} The rock spike.
 */
function createSpike(spot, map) {
  const floor = map.floorBelow(spot.column, spot.row);
  return new FallingSpike(spot.x, spot.y, floor);
}

/**
 * Creates the gate, Latch, the boss and all enemies.
 * @param {TileMap} map - The map of the level.
 * @returns {Object} The figures together with the map.
 */
function createFigures(map) {
  const gate = new Gate(9440, GROUND_Y);
  const latch = new Npc("latch", 17, 480, GROUND_Y);
  latch.facingLeft = true;
  const boss = new Boss(9085, GROUND_Y);
  boss.sightRange = 0;
  boss.lines = SHOUTS.hob;
  const enemies = createEnemies(map, boss);
  return { map, gate, latch, boss, enemies };
}

/**
 * Adds shards, hearts, checkpoints and traps to the level data.
 * @param {Object} data - The level data that is extended.
 */
function addObjects(data) {
  data.shards = createObjects(data.map, "s", createShard);
  data.hearts = createObjects(data.map, "h", createHeart);
  data.checkpoints = createObjects(data.map, "c", createCheckpoint);
  const plants = createObjects(data.map, "x", createTrapPlant);
  data.traps = plants.concat(createObjects(data.map, "!", createSpike));
}

/**
 * Builds the first level from map, figures, background and objects.
 * @returns {Level} The finished level.
 */
export default function createLevel1() {
  const map = new TileMap(LEVEL1_SCREENS, LEVEL_HEIGHT);
  const data = createFigures(map);
  data.width = map.width();
  data.groundY = GROUND_Y;
  data.rain = new Rain();
  data.backgroundLayers = createBackground(data.rain);
  data.tiles = createTiles(map, data.gate, data.latch);
  data.scene = new GateScene(data.gate, data.latch, WORLDS[0].gate);
  addObjects(data);
  return new Level(data);
}
