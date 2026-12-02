# Embercrest

A fantasy platformer written in plain JavaScript. No engine, no framework, no build step.

<a href="https://jnoks.github.io/embercrest/"><img src="docs/title.png" alt="Title screen of Embercrest: a young mage and a young knight under a grey sky" width="100%"></a>

**[Play it in the browser](https://jnoks.github.io/embercrest/)** with a keyboard or on a phone. One level, one boss and a locksmith who gets paid in spoons.

Embercrest is the final project of the object-oriented JavaScript module in my retraining as a software developer. The task was a small jump-and-run. I wanted to see how far plain JavaScript and one `<canvas>` would carry a complete game: a game loop, sprite animation, tile collision, enemies that see and talk, a boss with three phases, a quest and a scripted ending.

If you only have a minute: play the first screen, then jump to [How it is built](#how-it-is-built).

<p align="center">
  <img src="docs/gameplay.webp" alt="Gameplay: a rock spike falls from the ceiling, the mage fights two goblins and picks up an ember shard" width="640">
</p>

## The story

> Come closer to the fire. I will tell you a story.

Embercrest is a hall on a hill. A mage keeps its fire burning, a knight guards its door, and the fire keeps the land warm. Three years ago the old mage took the fire away and the old knight went with her. They did not come back. Now the land gets colder every day.

Two apprentices are left. One stays by the last small fire. One goes out to find the Ember. You decide who goes.

<table>
<tr>
<td width="50%"><img src="docs/hero-tansy.png" alt="Hero selection showing Tansy, the apprentice mage"></td>
<td width="50%"><img src="docs/hero-bram.png" alt="Hero selection showing Bram, the apprentice knight"></td>
</tr>
<tr>
<td><strong>Tansy</strong> throws fire and runs on mana. She wears the old mage's second-best hat. It is too big.</td>
<td><strong>Bram</strong> has a sword, a block and less to fear from a hit. He wears the old knight's red scarf. It itches.</td>
</tr>
</table>

The road leads through the Woodpile, where it has rained ever since Hob moved in. At the end of the wood a thorn gate is shut with a golden lock. Latch can open it. He wants five ember shards for the job. Four of them lie around in the wood. Hob has the fifth. In Latch's words: he is big, and he is angry.

<img src="docs/latch.png" alt="Latch, the locksmith, offers the quest in a dialog window" width="100%">

## What is in it

Seven kinds of enemies live in the Woodpile, and each one moves in its own way:

| Enemy             | What it does                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| Goblin            | Runs at you along its platform and swings a club.                                                             |
| Goblin&nbsp;chief | The same, with more health and a worse temper.                                                                |
| Ent               | Stands still like a tree until you are close. Its branch sweeps low over the ground, so you can jump over it. |
| Dino              | Fast, but needs most of a second to turn around.                                                              |
| Spider            | Stays where it is and spits webs that slow you down.                                                          |
| Mosquito          | Hovers above you and dives.                                                                                   |
| Beholder          | Floats in the air and shoots rings of fire.                                                                   |

Enemies only react to what they can see. A wall of rock between you and a goblin means the goblin has no idea you are there. When one of them does spot you, he says so, and a second one close by may answer: "Wake up!", "Not now...".

<img src="docs/block.png" alt="Bram blocks the branch of an ent with his sword" width="100%">

The pits are full of plants that snap, and some ceilings carry rock spikes that shake loose when you walk under them. Tansy keeps her distance with bolts that cost mana. Bram has to get close, but he takes less damage and can block whatever comes from the front for as long as his stamina lasts.

Then there is Hob. He fights in three phases. Every time he loses a third of his health he throws a fit that shakes the screen and pushes you away, and he comes back faster and with one more spell: ice shards first, then lightning, then fireballs.

<p align="center">
  <img src="docs/boss.webp" alt="Boss fight: Hob throws an ice shard, rages under a bolt of lightning and attacks with his sword" width="640">
</p>

Around all that there is a quest log, dialogs with portraits, four checkpoints, a save game, two difficulty levels, sound effects, music and a narrator who reads the story, a mute switch that remembers what you chose, fullscreen, and touch controls for phones and tablets.

And it rains. It rains in the whole level until Hob is beaten. Then the rain thins out and the sun comes up behind the clouds.

## By the numbers

<table>
<tr><td><strong>Language</strong></td><td>JavaScript (ES modules), HTML, CSS</td></tr>
<tr><td><strong>Dependencies</strong></td><td>none</td></tr>
<tr><td><strong>Build step</strong></td><td>none</td></tr>
<tr><td><strong>Rendering</strong></td><td>Canvas 2D at 960 × 540, scaled up with hard pixels</td></tr>
<tr><td><strong>Code</strong></td><td>82 modules, 71 classes, 600 functions, about 5,300 lines</td></tr>
<tr><td><strong>Longest function</strong></td><td>14 lines</td></tr>
<tr><td><strong>Longest file</strong></td><td>339 lines of code</td></tr>
<tr><td><strong>Documentation</strong></td><td>JSDoc on every function, type-checked by the editor</td></tr>
<tr><td><strong>Level</strong></td><td>10 screens, 9,600 px wide, 18 enemies, 16 traps</td></tr>
<tr><td><strong>Assets</strong></td><td>527 images, 31 sound effects, 2 music tracks, 37 voice lines</td></tr>
<tr><td><strong>History</strong></td><td>more than 230 commits in four weeks</td></tr>
</table>

## How it is built

Everything described here is in this repository. There is no library underneath it.

```mermaid
flowchart LR
  script[script.js] --> Game
  Game --> Keyboard
  Game --> Overlays[menus and text boxes]
  Game --> World
  World --> Level
  World --> Battle
  World --> Hud[HUD]
  Level --> TileMap
  Level --> Things[enemies, traps, items, scenery]
```

### One loop, small steps

`Game.loop` runs once per frame and hands the elapsed time to everything that moves. The time is capped at a tenth of a second, so a tab that was in the background does not send the hero through the floor when it comes back.

```js
loop(time) {
  const delta = Math.min((time - this.lastTime) / 1000, 0.1);
  this.lastTime = time;
  if (!isPortrait()) this.step(delta);
  requestAnimationFrame((t) => this.loop(t));
}
```

Menus, dialogs and the quest log are overlays. While one of them is open the world is still drawn but no longer updated. That is the whole pause function.

### A level is a list of strings

The Woodpile is ten screens wide. Each screen is nine strings of fifteen characters. This is the first one, next to what the game makes of it:

<table>
<tr>
<td>

```js
[
  "#######..######",
  "#####l...######",
  "##.j.....###...",
  "#&.t......l....",
  "####.........t.",
  "#&..........&##",
  "##.......b..###",
  "##u..T...######",
  "###############",
],
```

</td>
<td><img src="docs/screen-1.png" alt="The first screen of the level as it appears in the game" width="460"></td>
</tr>
</table>

`#` is rock and `.` is air. Letters place things: `g` a goblin, `s` an ember shard, `c` a checkpoint, `x` a snapping plant, `!` a rock spike, `T` and `t` trees, `l` a vine, `&` ivy on the rock. `TileMap` joins the screens and chooses the image for every tile by looking at its neighbours. A grass top, an underside, a left edge or an inner corner is never written down anywhere. Moving a platform means moving a few characters.

<img src="docs/level.png" alt="The whole level: ten screens in two rows" width="100%">

### Collision without a physics engine

Hitboxes are plain rectangles. Every frame the world moves the hero and then asks the map three questions: did I walk into a wall, did I hit a ceiling, is there floor under me? The third one checks every row of tiles between the old and the new position of the feet, so a fast fall cannot slip through a thin platform.

```js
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
```

The comments are German because that is the language of my course. Names, commits and everything on screen are English.

### Enemies that see

`TileMap.blocksView` walks along the line from an enemy to the hero in steps of 16 px and stops at the first piece of rock. An enemy without a line of sight stays idle. Every walking enemy also knows where its platform ends and does not step off it.

### One class tree

Gravity, hitboxes, damage and the timers for hit stun, invincibility and cooldowns sit in `MovableObject`. What a subclass adds is mostly numbers and a list of animations. `Ent` is 59 lines of code.

```mermaid
flowchart LR
  DrawableObject --> MovableObject
  MovableObject --> Character --> Heroes[Mage, Knight]
  MovableObject --> Enemy --> Goblin --> GoblinChief
  Enemy --> Others[Ent, Dino, Spider, Mosquito, Beholder]
  Enemy --> Boss
  MovableObject --> Projectile --> Shots[Bolt, IceShard, Fireball, FireRing, Web]
  MovableObject --> Trap --> Traps[TrapPlant, FallingSpike]
  MovableObject --> Figure --> Npc
```

An arrow points from a class to the classes that extend it.

### A cutscene made from the same parts

When Latch opens the gate, nobody is at the keyboard. `GateScene` swaps the hero's `Keyboard` for an `Autopilot`, an object with the same flags for left, right, jump and attack. The hero then runs on exactly the code that runs in play. The scene itself is a list of step names. Each step is a method that returns `true` once it is finished:

```js
const STEPS = [
  "gather",
  "trade",
  "reachLock",
  "pickLock",
  "reachLock",
  "pickLock",
  "unlock",
  "open",
  "narrate",
  "stepAside",
  "farewell",
];
```

```js
update() {
  this.exit();
  if (!this.isRunning()) return;
  const step = STEPS[this.index];
  if (this[step]()) this.index += 1;
  if (!this.isRunning()) this.character.keyboard = this.keyboard;
}
```

### Touch, checked on a real Safari

The on-screen buttons are plain HTML on top of the canvas. Apart from the gear they only appear on devices with a coarse pointer. The two arrows are one element that is split in the middle, so a thumb can slide from left to right without lifting.

<img src="docs/touch.png" alt="The game on a phone in landscape with the touch buttons" width="100%">

One bug only existed on Safari for iOS 27. The groups of buttons came out wider than the buttons in them, because the flex container measured its children by the natural width of the images inside. Chrome's device emulation showed nothing. It took measuring the boxes in the iOS simulator to see it, and four lines of CSS to fix it.

### Small functions on purpose

Two rules came with the course: no function longer than 14 lines and no file longer than 400. They are the reason there are 600 functions. A function that has to fit into 14 lines can only do one thing, and it needs a name that says what.

Every function has a JSDoc block with types. A `jsconfig.json` with `checkJs` lets VS Code check the plain JavaScript against those types, so a wrong argument shows up in the editor without TypeScript and without a build.

### Saving and sound

Progress goes into `localStorage`: the shards you found, the last checkpoint, the state of the quest, the hero and the difficulty. The mute switch is stored the same way.

`Sound` loads the effects and the two music tracks once and plays them by name. `Voice` maps every line of the story to its recording and falls back to the speech synthesis of the browser for a line that has none.

## Where things are

```text
embercrest/
├── index.html         page, canvas and touch buttons
├── style.css          layout, touch layout, fullscreen
├── script.js          waits for the font, then starts the game
├── js/
│   ├── game.js        game loop, menus, texts, saving
│   ├── world.js       one level in play: camera, collisions, quest triggers
│   ├── battle.js      who hits whom
│   ├── tile-map.js    text map to tiles, collision queries, line of sight
│   ├── keyboard.js    keyboard, touch buttons, steering pad
│   ├── gate-scene.js  the scripted scene at the gate
│   ├── data/          story, level map, difficulty
│   ├── entities/      37 classes: heroes, enemies, projectiles, traps, scenery
│   └── ui/            21 classes: HUD, menus, text boxes, speech bubbles
├── assets/            images, sounds, music, voice lines, font
└── docs/              the pictures on this page
```

## Controls

| Action                   | Keyboard     | Touch                 |
| ------------------------ | ------------ | --------------------- |
| Move                     | `A` `D`      | arrows                |
| Jump, double jump        | `W`, `W` `W` | arrow up              |
| Attack                   | `Space`      | star                  |
| Block (Bram only)        | `S`          | shield                |
| Talk                     | `E`          | speech bubble         |
| Quest log                | `Q`          | tap the shard counter |
| Pause, sound, fullscreen | `Esc`        | gear                  |
| Confirm                  | `Enter`      | tap                   |

The gear in the top right corner also works with a mouse.

## Run it locally

The game uses ES modules, so it needs a web server. Any static one will do.

```bash
git clone https://github.com/Jnoks/embercrest.git
cd embercrest
python3 -m http.server 8000
```

Then open `http://localhost:8000`. The Live Server extension for VS Code works as well.

## What is not there yet

- There is one level. Four more worlds exist as story and dialog in `js/data/worlds.js`, but not as levels.
- There are no automated tests in the repository.
- The values of an enemy are set in two places: defaults in its class and a table per difficulty that overrides them. One of the two should go.
- The art and the audio come from licensed packs. I chose, cut and mixed them, but I did not draw or record them.

The game itself says what comes next, on the last screen: an item shop with new spells, more life and more mana, four more worlds, new enemies and bosses. The story goes on.

## Credits

- Pixel art: Fantasy Platformer Game Kit by [CraftPix.net](https://craftpix.net). It is a licensed pack and not free to reuse from this repository.
- Sound effects and music: see [`assets/audio/credits.txt`](assets/audio/credits.txt). Effects by Little Robot Sound Factory (CC BY 3.0), artisticdude and Kenney (CC0), music by nene and Juhani Junkala (CC0).
- Font: Silkscreen, SIL Open Font License 1.1.

The code is here to be read. There is no open-source license on it. The art and audio belong to their creators.

Made by [Jnoks](https://github.com/Jnoks).
