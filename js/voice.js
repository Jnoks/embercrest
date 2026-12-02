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
  /** Assigns all spoken texts their recordings. */
  constructor() {
    this.files = {};
    this.audio = null;
    this.addLines("intro", INTRO_PAGES);
    this.addHeroes();
    this.addWorld(WORLDS[0]);
  }

  /** Assigns the descriptions of the heroes their recordings. */
  addHeroes() {
    for (let i = 0; i < HEROES.length; i++) {
      this.addLines(HEROES[i].id, [HEROES[i].description]);
    }
  }

  /**
   * Assigns all texts of a world their recordings.
   * @param {Object} world - The data of the world from `WORLDS`.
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
   * Assigns the pages of a text numbered recordings.
   * @param {string} name - Name of the text, start of the file name.
   * @param {string[]} pages - The pages of the text.
   */
  addLines(name, pages) {
    for (let i = 0; i < pages.length; i++) {
      this.files[pages[i]] = `${VOICE_PATH}${name}-${i + 1}.m4a`;
    }
  }

  /**
   * Speaks a text with its recording or with the browser's speech synthesis.
   * @param {string} text - The text that is spoken.
   * @param {string} speaker - Name of the figure that speaks.
   */
  speak(text, speaker) {
    if (sound.muted) return;
    if (this.files[text]) this.play(this.files[text]);
    else this.read(text, speaker);
  }

  /**
   * Plays a recording and stops the running one first.
   * @param {string} file - Path of the audio file.
   */
  play(file) {
    this.stop();
    this.audio = new Audio(file);
    this.audio.volume = VOICE_VOLUME;
    sound.start(this.audio);
  }

  /**
   * Reads a text aloud with the browser's speech synthesis.
   * @param {string} text - The text that is read aloud.
   * @param {string} speaker - Name of the figure, decides pitch and speed.
   */
  read(text, speaker) {
    const settings = SPEAKERS[speaker] || NARRATOR;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANGUAGE;
    utterance.pitch = settings.pitch;
    utterance.rate = settings.rate;
    speechSynthesis.speak(utterance);
  }

  /** Stops the speech synthesis and the running recording. */
  stop() {
    speechSynthesis.cancel();
    if (this.audio) this.audio.pause();
  }
}

export const voice = new Voice();
