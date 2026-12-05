// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world for a fixed number of steps, steered by a simple autopilot, so the frame
// is what a short game really looks like and the same seed always gives the same frame.
import { CELEBRATE_SECONDS, STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const START_SECONDS = 2;
const PLAY_MELT_SECONDS = 2.6;
const PLAY_TYPE_SECONDS = 0.4;
const END_LIMIT_SECONDS = 600;

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  if (name !== 'play' && name !== 'end') {
    world.toTitle();
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP);
    return { screen: SCREEN_TITLE, best: 0 };
  }

  world.startGame();
  if (name === 'play') {
    // Let the word melt a little, then type its first three letters, so the frame shows a
    // word mid-melt, a half-filled answer row and the melt bar part full.
    for (let i = 0; i < PLAY_MELT_SECONDS / STEP; i += 1) world.step(STEP);
    const word = world.state.word;
    for (let i = 0; i < Math.min(3, word.length); i += 1) world.typeLetter(word[i]);
    for (let i = 0; i < PLAY_TYPE_SECONDS / STEP; i += 1) world.step(STEP);
    return { screen: SCREEN_PLAY, best: 0 };
  }

  // End: save the first word, so the end screen shows a real score, then the autopilot
  // never types again, so every later word melts away until the lives run out and the
  // game-over screen with its final stats is what the frame shows.
  for (const ch of world.state.word) world.typeLetter(ch);
  for (let i = 0; i < CELEBRATE_SECONDS / STEP + 10; i += 1) world.step(STEP);
  for (let i = 0; i < END_LIMIT_SECONDS / STEP; i += 1) {
    world.step(STEP);
    if (world.state.screen === SCREEN_OVER) break;
  }
  return { screen: SCREEN_OVER, best: world.state.score };
}
