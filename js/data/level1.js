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
 * Erstellt alles, was zur Landschaft gehört, in der Reihenfolge von hinten nach
 * vorn.
 * @param {TileMap} map - Die Karte des Levels.
 * @param {Gate} gate - Das Tor.
 * @param {Npc} latch - Der NPC Latch.
 * @returns {Object[]} Hintergrund-Fels, Tor, Bäume, Boden, Efeu, Ranken, Büsche
 *   und Latch.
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
 * Erstellt die Ebenen des Hintergrunds von hinten nach vorn.
 * @param {Rain} rain - Der Regen, nach dem sich die Sonne richtet.
 * @returns {Object[]} Himmel, Sonne, Wolken, Berge und Bäume.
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
 * Erstellt für jedes Vorkommen eines Zeichens in der Karte ein Objekt.
 * @param {TileMap} map - Die Karte des Levels.
 * @param {string} char - Das Zeichen in der Karte.
 * @param {Function} create - Funktion, die aus einer Fundstelle ein Objekt
 *   baut.
 * @returns {Object[]} Die erstellten Objekte.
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
 * Erstellt die Gegner einer Art, die am Boden laufen.
 * @param {TileMap} map - Die Karte des Levels.
 * @param {Object} kind - Die Art mit Zeichen `char` und Klasse `type`.
 * @returns {Object[]} Die Gegner, jeder mit seiner Plattform als Zone.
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
 * Erstellt die Gegner einer Art, die fliegen.
 * @param {TileMap} map - Die Karte des Levels.
 * @param {Object} kind - Die Art mit Zeichen `char` und Klasse `type`.
 * @returns {Object[]} Die fliegenden Gegner.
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
 * Erstellt alle Gegner des Levels und hängt den Boss an.
 * @param {TileMap} map - Die Karte des Levels.
 * @param {Boss} boss - Der Boss.
 * @returns {Object[]} Alle Gegner, der Boss zuletzt.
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
 * Erstellt einen Ember Shard über dem Boden.
 * @param {Object} spot - Die Fundstelle in der Karte.
 * @returns {EmberShard} Der Shard.
 */
function createShard(spot) {
  return new EmberShard(spot.x, spot.floor - SHARD_HEIGHT);
}

/**
 * Erstellt ein Herz in der Mitte einer Zelle.
 * @param {Object} spot - Die Fundstelle in der Karte.
 * @returns {Heart} Das Herz.
 */
function createHeart(spot) {
  return new Heart(spot.x, spot.y + TILE_SIZE / 2);
}

/**
 * Erstellt einen Kontrollpunkt auf dem Boden.
 * @param {Object} spot - Die Fundstelle in der Karte.
 * @returns {Checkpoint} Der Kontrollpunkt.
 */
function createCheckpoint(spot) {
  return new Checkpoint(spot.x, spot.floor);
}

/**
 * Erstellt eine Schnapp-Pflanze und rückt sie in ihrer Grube zur Mitte.
 * @param {Object} spot - Die Fundstelle in der Karte.
 * @param {TileMap} map - Die Karte des Levels.
 * @returns {TrapPlant} Die Schnapp-Pflanze.
 */
function createTrapPlant(spot, map) {
  const zone = map.zone(spot.column, spot.row);
  const middle = (zone.left + zone.right) / 2;
  let x = spot.x + Math.sign(middle - spot.x) * PIT_SHIFT;
  if (zone.right - zone.left === 2 * TILE_SIZE) x = middle;
  return new TrapPlant(x, spot.floor);
}

/**
 * Erstellt einen Felsdorn, der bis zum Boden darunter fällt.
 * @param {Object} spot - Die Fundstelle in der Karte.
 * @param {TileMap} map - Die Karte des Levels.
 * @returns {FallingSpike} Der Felsdorn.
 */
function createSpike(spot, map) {
  const floor = map.floorBelow(spot.column, spot.row);
  return new FallingSpike(spot.x, spot.y, floor);
}

/**
 * Erstellt Tor, Latch, Boss und alle Gegner.
 * @param {TileMap} map - Die Karte des Levels.
 * @returns {Object} Die Figuren zusammen mit der Karte.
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
 * Ergänzt die Level-Daten um Shards, Herzen, Kontrollpunkte und Fallen.
 * @param {Object} data - Die Level-Daten, die ergänzt werden.
 */
function addObjects(data) {
  data.shards = createObjects(data.map, "s", createShard);
  data.hearts = createObjects(data.map, "h", createHeart);
  data.checkpoints = createObjects(data.map, "c", createCheckpoint);
  const plants = createObjects(data.map, "x", createTrapPlant);
  data.traps = plants.concat(createObjects(data.map, "!", createSpike));
}

/**
 * Baut das erste Level aus Karte, Figuren, Hintergrund und Objekten.
 * @returns {Level} Das fertige Level.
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
