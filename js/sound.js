const SFX_PATH = "./assets/audio/sfx/";
const MUSIC_PATH = "./assets/audio/music/";
const EFFECT_VOLUME = 0.25;
const MUSIC_VOLUME = 0.08;
const MUTE_KEY = "embercrest-muted";
const TRACKS = ["forest", "boss"];
const EFFECTS = [
  "jump",
  "cast",
  "hit",
  "defeat",
  "hurt",
  "death",
  "shard",
  "heart",
  "checkpoint",
  "crack",
  "break",
  "ice",
  "thunder",
  "fire",
  "roar",
  "web",
  "ring",
  "unlock",
  "page",
  "click",
  "win",
  "swing",
  "snap",
  "block",
  "goblin",
  "chief",
  "ent",
  "dino",
  "spider",
  "mosquito",
  "beholder",
];

export default class Sound {
  /**
   * Loads all sounds and reads from `localStorage` whether the sound is off.
   */
  constructor() {
    this.muted = localStorage.getItem(MUTE_KEY) === "true";
    this.effects = this.load(SFX_PATH, ".wav", EFFECTS, EFFECT_VOLUME, false);
    this.tracks = this.load(MUSIC_PATH, ".m4a", TRACKS, MUSIC_VOLUME, true);
    this.track = null;
  }

  /**
   * Loads a group of audio files.
   * @param {string} path - Folder of the files.
   * @param {string} type - File extension with the dot, for example `.wav`.
   * @param {string[]} names - Names of the files without extension.
   * @param {number} volume - Volume from 0 to 1.
   * @param {boolean} loop - `true` if the sound should loop.
   * @returns {Object} The audio objects, stored under their names.
   */
  load(path, type, names, volume, loop) {
    const sounds = {};
    for (let i = 0; i < names.length; i++) {
      const audio = new Audio(path + names[i] + type);
      audio.volume = volume;
      audio.loop = loop;
      sounds[names[i]] = audio;
    }
    return sounds;
  }

  /**
   * Plays an audio object and catches errors of the browser.
   * @param {HTMLAudioElement} audio - The audio object.
   */
  start(audio) {
    audio.play().catch(() => {});
  }

  /**
   * Plays an effect from the beginning if the sound is on.
   * @param {string} name - Name of the effect.
   */
  play(name) {
    if (this.muted) return;
    this.effects[name].currentTime = 0;
    this.start(this.effects[name]);
  }

  /**
   * Switches to a music track and starts it from the beginning.
   * @param {string} name - Name of the track.
   */
  playMusic(name) {
    const track = this.tracks[name];
    if (this.track === track) return;
    if (this.track) this.track.pause();
    this.track = track;
    this.track.currentTime = 0;
    this.resume();
  }

  /** Continues the music if the sound is on. */
  resume() {
    if (this.muted || !this.track) return;
    this.start(this.track);
  }

  /** Pauses the music that is playing. */
  pause() {
    if (this.track) this.track.pause();
  }

  /** Stops the music and forgets the track. */
  stopMusic() {
    this.pause();
    this.track = null;
  }

  /** Toggles the sound and remembers the choice in `localStorage`. */
  toggle() {
    this.muted = !this.muted;
    localStorage.setItem(MUTE_KEY, String(this.muted));
    if (this.muted) this.pause();
    else this.resume();
  }
}

export const sound = new Sound();
