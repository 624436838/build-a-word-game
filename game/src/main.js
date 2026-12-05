// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between title, play, celebrate, reveal, paused and game over.
//
// ?seed=N fixes the word order and the melt order. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, SOUND_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import {
  ACTION_BACKSPACE, ACTION_CONFIRM, ACTION_LETTER, ACTION_PAUSE, ACTION_SOUND,
  createInput,
} from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { isMuted, setMuted, soundGood, soundKey, soundMelt, soundOver } from './sound.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function readMuted() {
  try {
    return window.localStorage.getItem(SOUND_KEY) === 'off';
  } catch {
    return false;
  }
}

function saveMuted(value) {
  try {
    window.localStorage.setItem(SOUND_KEY, value ? 'off' : 'on');
  } catch {
    // Ignore storage failures.
  }
}

setMuted(readMuted());
let best = readBest();
let lastScore = 0;
let lastLives = 3;
let lastScreen = world.state.screen;

function announce(message) {
  status.textContent = message;
}

/** One input action, applied to the world. Returns true when it changed anything audible. */
function applyAction(action) {
  const state = world.state;
  if (action.action === ACTION_SOUND) {
    setMuted(!isMuted());
    saveMuted(isMuted());
    return false;
  }
  if (action.action === ACTION_CONFIRM) {
    if (state.screen === SCREEN_TITLE) {
      world.startGame();
      announce('Game started. Type the word before it melts away.');
    } else if (state.screen === SCREEN_OVER) {
      world.startGame();
      announce('New game started.');
    }
    return false;
  }
  if (action.action === ACTION_PAUSE) {
    if (state.screen === SCREEN_PLAY) {
      world.pause();
      announce('Paused.');
    } else if (state.screen === SCREEN_PAUSED) {
      world.resume();
      announce('Resumed.');
    }
    return false;
  }
  if (action.action === ACTION_LETTER) {
    if (state.screen === SCREEN_PLAY) {
      world.typeLetter(action.value);
      soundKey();
    }
    return false;
  }
  if (action.action === ACTION_BACKSPACE) {
    if (state.screen === SCREEN_PLAY) world.backspace();
    return false;
  }
  return false;
}

/** Sounds and announcements for what changed since the last frame. */
function reactToChanges() {
  const state = world.state;
  if (state.score > lastScore) soundGood();
  if (state.lives < lastLives) {
    soundMelt();
    if (state.lives === 0) soundOver();
  }
  if (state.screen === SCREEN_OVER && lastScreen !== SCREEN_OVER) {
    if (state.score > best) {
      best = state.score;
      saveBest(best);
      announce(`Game over. New best score ${state.score}.`);
    } else {
      announce(`Game over. Final score ${state.score}. Best ${best}.`);
    }
  }
  if (state.screen === SCREEN_TITLE && lastScreen !== SCREEN_TITLE) {
    announce('Wordmelt. Save the word before it melts away.');
  }
  lastScore = state.score;
  lastLives = state.lives;
  lastScreen = state.screen;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    canvas.dataset.screen = scene.screen;
    renderer.draw(world.state, scene.best, isMuted());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    for (const action of input.drain()) applyAction(action);
    accumulator += elapsed;
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    canvas.dataset.screen = world.state.screen;
    reactToChanges();
    renderer.draw(world.state, best, isMuted());
    requestAnimationFrame(frame);
  }

  announce('Wordmelt. Save the word before it melts away. Press Enter to start.');
  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
