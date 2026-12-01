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
  /** Lädt alle Töne und liest aus dem `localStorage`, ob der Ton aus ist. */
  constructor() {
    this.muted = localStorage.getItem(MUTE_KEY) === "true";
    this.effects = this.load(SFX_PATH, ".wav", EFFECTS, EFFECT_VOLUME, false);
    this.tracks = this.load(MUSIC_PATH, ".m4a", TRACKS, MUSIC_VOLUME, true);
    this.track = null;
  }

  /**
   * Lädt eine Gruppe von Audio-Dateien.
   * @param {string} path - Ordner der Dateien.
   * @param {string} type - Dateiendung mit Punkt, zum Beispiel `.wav`.
   * @param {string[]} names - Namen der Dateien ohne Endung.
   * @param {number} volume - Lautstärke von 0 bis 1.
   * @param {boolean} loop - `true`, wenn der Ton in Schleife laufen soll.
   * @returns {Object} Die Audio-Objekte, abgelegt unter ihrem Namen.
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
   * Spielt ein Audio-Objekt ab und fängt Fehler des Browsers ab.
   * @param {HTMLAudioElement} audio - Das Audio-Objekt.
   */
  start(audio) {
    audio.play().catch(() => {});
  }

  /**
   * Spielt einen Effekt von vorn ab, wenn der Ton an ist.
   * @param {string} name - Name des Effekts.
   */
  play(name) {
    if (this.muted) return;
    this.effects[name].currentTime = 0;
    this.start(this.effects[name]);
  }

  /**
   * Wechselt zu einem Musikstück und startet es von vorn.
   * @param {string} name - Name des Musikstücks.
   */
  playMusic(name) {
    const track = this.tracks[name];
    if (this.track === track) return;
    if (this.track) this.track.pause();
    this.track = track;
    this.track.currentTime = 0;
    this.resume();
  }

  /** Setzt die Musik fort, wenn der Ton an ist. */
  resume() {
    if (this.muted || !this.track) return;
    this.start(this.track);
  }

  /** Hält die laufende Musik an. */
  pause() {
    if (this.track) this.track.pause();
  }

  /** Stoppt die Musik und vergisst das Musikstück. */
  stopMusic() {
    this.pause();
    this.track = null;
  }

  /** Schaltet den Ton um und merkt sich die Wahl im `localStorage`. */
  toggle() {
    this.muted = !this.muted;
    localStorage.setItem(MUTE_KEY, String(this.muted));
    if (this.muted) this.pause();
    else this.resume();
  }
}

export const sound = new Sound();
