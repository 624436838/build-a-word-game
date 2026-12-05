// Every tuning number, colour and screen layout in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends on
// the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const LIVES = 3;

/** How many words saved before the level (and the word length) goes up. */
export const WORDS_PER_LEVEL = 4;

/** A round is a DOUBLE DRIP when its number is a multiple of this: the melt runs twice as
 * fast and the points double. */
export const DOUBLE_DRIP_EVERY = 5;

/** Seconds between one letter melting and the next, at level 1; it shrinks per level. */
export const MELT = { firstInterval: 1.15, perLevel: 0.08, minInterval: 0.45 };

/** Seconds a melted letter takes to drip away on screen. */
export const MELT_ANIM = 0.4;

/** Seconds the "SAVED!" celebration and the "the word was..." reveal each last. */
export const CELEBRATE_SECONDS = 0.9;
export const REVEAL_SECONDS = 1.4;

/** Scoring: a saved word pays 10 per letter, plus 5 per letter still on screen, plus 5 per
 * step of the current streak; saving a word before any letter melts pays a PERFECT bonus. */
export const SCORE = { perLetter: 10, perRemainingLetter: 5, perStreak: 5, perfect: 25 };

export const PALETTE = {
  backdrop: '#171126',
  backdrop2: '#211738',
  panel: '#2a2044',
  panelEdge: '#4a3a72',
  tile: '#ffe9bf',
  tileText: '#241a10',
  tileGood: '#3ddc97',
  tileBad: '#ff6b5e',
  tileEmpty: '#332a4d',
  accent: '#ffc94d',
  accent2: '#ff6b5e',
  teal: '#3ddc97',
  text: '#f4efe8',
  muted: '#a89ec2',
  key: '#3a2f5c',
  keyText: '#f4efe8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordmelt.best';
export const SOUND_KEY = 'wordmelt.sound';

/** Word-tile geometry: tiles are laid out in one centred row. */
export function tileLayout(wordLength) {
  const size = wordLength <= 6 ? 72 : wordLength <= 8 ? 64 : 56;
  const gap = 10;
  const total = wordLength * size + (wordLength - 1) * gap;
  const x0 = (FIELD.width - total) / 2;
  const y = 168;
  return { size, gap, x0, y };
}

/** The on-screen keyboard: three rows of letter keys plus a backspace key. */
export const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
export function keyboardLayout() {
  const keyW = 58;
  const keyH = 54;
  const gap = 8;
  const y0 = 452;
  const rows = KEY_ROWS.map((row, r) => {
    const total = row.length * keyW + (row.length - 1) * gap;
    const x0 = (FIELD.width - total) / 2;
    return [...row].map((ch, i) => ({
      ch,
      x: x0 + i * (keyW + gap),
      y: y0 + r * (keyH + gap),
      w: keyW,
      h: keyH,
    }));
  });
  // Backspace sits at the end of the bottom row.
  const last = rows[2][rows[2].length - 1];
  rows[2].push({ ch: 'DEL', x: last.x + keyW + gap, y: last.y, w: keyW, h: keyH });
  return rows.flat();
}

/** The big action buttons (start, play again, how-to) share one centred slot. */
export function actionButton() {
  return { x: FIELD.width / 2 - 150, y: 596, w: 300, h: 62 };
}

/** The small sound toggle in the top-right corner. */
export function soundButton() {
  return { x: FIELD.width - 116, y: 14, w: 100, h: 34 };
}

/** The small pause button beside it. */
export function pauseButton() {
  return { x: FIELD.width - 232, y: 14, w: 100, h: 34 };
}
