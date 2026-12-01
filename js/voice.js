import { sound } from "./sound.js";
import { HEROES, INTRO_PAGES } from "./data/story.js";
import { WORLDS } from "./data/worlds.js";

const VOICE_PATH = "./assets/audio/voice/";
const VOICE_VOLUME = 0.5;
const LANGUAGE = "en-US";
const NARRATOR = { pitch: 0.9, rate: 0.9 };
const SPEAKERS = {
  Latch: { pitch: 1.4, rate: 1 },
  Hob: { pitch: 0.5, rate: 0.85 },
};

export default class Voice {
  /** Ordnet allen gesprochenen Texten ihre Aufnahmen zu. */
  constructor() {
    this.files = {};
    this.audio = null;
    this.addLines("intro", INTRO_PAGES);
    this.addHeroes();
    this.addWorld(WORLDS[0]);
  }

  /** Ordnet den Beschreibungen der Helden ihre Aufnahmen zu. */
  addHeroes() {
    for (let i = 0; i < HEROES.length; i++) {
      this.addLines(HEROES[i].id, [HEROES[i].description]);
    }
  }

  /**
   * Ordnet allen Texten einer Welt ihre Aufnahmen zu.
   * @param {Object} world - Die Daten der Welt aus `WORLDS`.
   */
  addWorld(world) {
    this.addLines("arrival", world.arrival);
    this.addLines("offer", world.quest.offer);
    this.addLines("reminder", world.quest.reminder);
    this.addLines("complete", world.quest.complete);
    this.addLines("farewell", world.quest.farewell);
    this.addLines("locked", world.gate.locked);
    this.addLines("opened", world.gate.opened);
    this.addLines("boss", world.boss.intro);
    this.addLines("defeat", world.boss.defeat);
    this.addLines("cleared", world.cleared);
    this.addLines("ending", world.ending);
  }

  /**
   * Ordnet den Seiten eines Textes nummerierte Aufnahmen zu.
   * @param {string} name - Name des Textes, Anfang des Dateinamens.
   * @param {string[]} pages - Die Seiten des Textes.
   */
  addLines(name, pages) {
    for (let i = 0; i < pages.length; i++) {
      this.files[pages[i]] = `${VOICE_PATH}${name}-${i + 1}.m4a`;
    }
  }

  /**
   * Spricht einen Text mit seiner Aufnahme oder mit der Sprachausgabe des
   * Browsers.
   * @param {string} text - Der Text, der gesprochen wird.
   * @param {string} speaker - Name der Figur, die spricht.
   */
  speak(text, speaker) {
    if (sound.muted) return;
    if (this.files[text]) this.play(this.files[text]);
    else this.read(text, speaker);
  }

  /**
   * Spielt eine Aufnahme ab und stoppt vorher die laufende.
   * @param {string} file - Pfad der Audio-Datei.
   */
  play(file) {
    this.stop();
    this.audio = new Audio(file);
    this.audio.volume = VOICE_VOLUME;
    sound.start(this.audio);
  }

  /**
   * Liest einen Text mit der Sprachausgabe des Browsers vor.
   * @param {string} text - Der Text, der vorgelesen wird.
   * @param {string} speaker - Name der Figur, bestimmt Tonhöhe und Tempo.
   */
  read(text, speaker) {
    const settings = SPEAKERS[speaker] || NARRATOR;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANGUAGE;
    utterance.pitch = settings.pitch;
    utterance.rate = settings.rate;
    speechSynthesis.speak(utterance);
  }

  /** Stoppt die Sprachausgabe und die laufende Aufnahme. */
  stop() {
    speechSynthesis.cancel();
    if (this.audio) this.audio.pause();
  }
}

export const voice = new Voice();
