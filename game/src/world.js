// The whole game as pure state: no DOM, no canvas, no sound here, so the logic can be
// tested on its own and driven by the screenshot autopilot. The world owns the word, its
// melting letters, the typed answer, the score, the lives and the level; the renderer only
// paints it and the input module only feeds it letters.
//
// Screens: 'title' -> 'play' -> ('celebrate' | 'reveal') -> 'play' ... -> 'over'.
// 'paused' freezes 'play'. The melt runs only while the screen is 'play'.
import {
  CELEBRATE_SECONDS, DOUBLE_DRIP_EVERY, LIVES, MELT, MELT_ANIM, REVEAL_SECONDS,
  SCORE, WORDS_PER_LEVEL,
} from './config.js';
import { bandForLevel } from './words.js';
import { pick, shuffled } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CELEBRATE = 'celebrate';
export const SCREEN_REVEAL = 'reveal';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** Seconds a letter stays visible after its melt starts, in world time. */
export function meltProgress(letter, time) {
  if (letter.meltedAt === null) return 0;
  return Math.min(1, (time - letter.meltedAt) / MELT_ANIM);
}

export function createWorld(random) {
  const state = {
    random,
    screen: SCREEN_TITLE,
    time: 0,
    // The current word and its category clue.
    word: '',
    category: '',
    letters: [], // { ch, meltedAt: null | world time }
    typed: '',
    // Round bookkeeping.
    round: 0,
    level: 1,
    score: 0,
    lives: LIVES,
    streak: 0,
    bestStreak: 0,
    wordsSaved: 0,
    guesses: 0,
    correctGuesses: 0,
    doubleDrip: false,
    meltInterval: MELT.firstInterval,
    meltTimer: 0,
    phaseTimer: 0,
    lastPoints: 0,
    lastWord: '',
    perfect: false,
    // Feedback banner: { text, kind: 'good' | 'bad' | 'info', until }.
    banner: null,
    // A shuffled deck per band, so words do not repeat until the band runs out.
    decks: new Map(),
    // The title screen's demo word: a fixed word with three letters already melted.
    demo: null,
  };

  /** Draw the next word of the band for this level, without repeating until the deck ends. */
  function drawWord(level) {
    const band = bandForLevel(level);
    let deck = state.decks.get(band);
    if (!deck || deck.length === 0) {
      deck = shuffled(random, band.words);
      state.decks.set(band, deck);
    }
    const [word, category] = deck.pop();
    // Never deal the same word twice in a row across a level change.
    if (word === state.lastWord && deck.length > 0) {
      deck.push([word, category]);
      return drawWord(level);
    }
    return { word, category };
  }

  function meltIntervalFor(level, doubleDrip) {
    const base = Math.max(MELT.minInterval, MELT.firstInterval - (level - 1) * MELT.perLevel);
    return doubleDrip ? base / 2 : base;
  }

  function showBanner(text, kind, seconds) {
    state.banner = { text, kind, until: state.time + seconds };
  }

  /** Start a fresh round: a new word, full tiles, the melt timer armed. */
  function startRound() {
    state.round += 1;
    const { word, category } = drawWord(state.level);
    state.word = word;
    state.category = category;
    state.letters = [...word].map((ch) => ({ ch, meltedAt: null }));
    state.typed = '';
    state.doubleDrip = state.round % DOUBLE_DRIP_EVERY === 0;
    state.meltInterval = meltIntervalFor(state.level, state.doubleDrip);
    state.meltTimer = state.meltInterval;
    state.screen = SCREEN_PLAY;
  }

  /** Melt one letter that is still on screen, chosen at random. Returns false when none left. */
  function meltOneLetter() {
    const standing = state.letters.filter((letter) => letter.meltedAt === null);
    if (standing.length === 0) return false;
    pick(random, standing).meltedAt = state.time;
    return true;
  }

  function lettersLeft() {
    return state.letters.filter((letter) => letter.meltedAt === null).length;
  }

  /** The word is gone: lose a life, show what it was, then the next round or game over. */
  function loseWord() {
    state.lives -= 1;
    state.streak = 0;
    state.lastWord = state.word;
    state.phaseTimer = REVEAL_SECONDS;
    state.screen = SCREEN_REVEAL;
    showBanner(`MELTED AWAY — the word was ${state.word}`, 'bad', REVEAL_SECONDS);
    if (state.lives <= 0) {
      state.screen = SCREEN_OVER;
      state.phaseTimer = 0;
      showBanner('', 'info', 0);
    }
  }

  function pointsForSave() {
    const remaining = lettersLeft();
    const perfect = remaining === state.word.length;
    let points = state.word.length * SCORE.perLetter
      + remaining * SCORE.perRemainingLetter
      + state.streak * SCORE.perStreak;
    if (perfect) points += SCORE.perfect;
    if (state.doubleDrip) points *= 2;
    return { points, perfect };
  }

  /** A typed answer reached the word's length: judge it. */
  function submit() {
    if (state.screen !== SCREEN_PLAY || state.typed.length !== state.word.length) return;
    state.guesses += 1;
    if (state.typed === state.word) {
      state.correctGuesses += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.wordsSaved += 1;
      const { points, perfect } = pointsForSave();
      state.lastPoints = points;
      state.perfect = perfect;
      state.score += points;
      state.phaseTimer = CELEBRATE_SECONDS;
      state.screen = SCREEN_CELEBRATE;
      const label = perfect ? 'PERFECT SAVE!' : state.doubleDrip ? 'DOUBLE DRIP SAVE!' : 'SAVED!';
      showBanner(`${label} +${points}`, 'good', CELEBRATE_SECONDS);
      if (state.wordsSaved % WORDS_PER_LEVEL === 0) {
        state.level += 1;
      }
    } else {
      // A wrong guess costs a letter: one tile splashes away at once.
      state.streak = 0;
      const hadLetter = meltOneLetter();
      state.typed = '';
      if (!hadLetter || lettersLeft() === 0) {
        loseWord();
      } else {
        showBanner('SPLASH! A wrong guess melts a letter', 'bad', 1.2);
      }
    }
  }

  const world = {
    state,

    /** Begin a new game from the title screen. */
    startGame() {
      state.screen = SCREEN_PLAY;
      state.time = 0;
      state.round = 0;
      state.level = 1;
      state.score = 0;
      state.lives = LIVES;
      state.streak = 0;
      state.bestStreak = 0;
      state.wordsSaved = 0;
      state.guesses = 0;
      state.correctGuesses = 0;
      state.lastPoints = 0;
      state.lastWord = '';
      state.perfect = false;
      state.banner = null;
      state.decks = new Map();
      startRound();
    },

    /** Back to the title screen, keeping the best score where the caller stored it. */
    toTitle() {
      state.screen = SCREEN_TITLE;
      state.banner = null;
      state.typed = '';
      state.demo = {
        word: 'WORDMELT',
        category: 'THE GAME ITSELF',
        letters: [...'WORDMELT'].map((ch, i) => ({
          ch,
          meltedAt: [1, 4, 6].includes(i) ? -1 : null,
        })),
      };
    },

    pause() {
      if (state.screen === SCREEN_PLAY) state.screen = SCREEN_PAUSED;
    },

    resume() {
      if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAY;
    },

    /** Type one letter; a full answer submits itself. */
    typeLetter(ch) {
      if (state.screen !== SCREEN_PLAY) return;
      const letter = ch.toUpperCase();
      if (!/^[A-Z]$/.test(letter)) return;
      if (state.typed.length >= state.word.length) return;
      state.typed += letter;
      if (state.typed.length === state.word.length) submit();
    },

    backspace() {
      if (state.screen !== SCREEN_PLAY) return;
      state.typed = state.typed.slice(0, -1);
    },

    /** Advance the world by `dt` seconds of play. */
    step(dt) {
      state.time += dt;
      if (state.banner && state.time > state.banner.until) state.banner = null;
      if (state.screen === SCREEN_PLAY) {
        state.meltTimer -= dt;
        if (state.meltTimer <= 0) {
          state.meltTimer += state.meltInterval;
          meltOneLetter();
          if (lettersLeft() === 0) loseWord();
        }
      } else if (state.screen === SCREEN_CELEBRATE || state.screen === SCREEN_REVEAL) {
        state.phaseTimer -= dt;
        if (state.phaseTimer <= 0) {
          if (state.screen === SCREEN_CELEBRATE) startRound();
          else if (state.lives > 0) startRound();
        }
      }
    },

    /** Fraction of the word already melted, for the melt bar. */
    meltFraction() {
      if (state.letters.length === 0) return 0;
      const gone = state.letters.filter((letter) => letter.meltedAt !== null).length;
      return gone / state.letters.length;
    },

    /** Accuracy so far, as a whole percent. */
    accuracy() {
      if (state.guesses === 0) return 100;
      return Math.round((state.correctGuesses / state.guesses) * 100);
    },
  };

  world.toTitle();
  return world;
}
