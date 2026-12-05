// Everything the player sees, painted on one canvas from the world state alone. The
// renderer never changes the world: the same state always paints the same frame, which is
// what makes the screenshots repeatable. Layout numbers live in config.js, shared with the
// input module so clicks land on the keys and buttons drawn here.
import {
  FIELD, FONT, PALETTE, actionButton, keyboardLayout, pauseButton, soundButton, tileLayout,
} from './config.js';
import {
  SCREEN_CELEBRATE, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_REVEAL,
  SCREEN_TITLE, meltProgress,
} from './world.js';

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function button(ctx, rect, label, fill, color) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, `700 26px ${FONT}`, color);
}

/** One word tile: a standing letter, a letter mid-drip, or an empty melted slot. */
function drawTile(ctx, letter, x, y, size, now, showAnyway, celebrate) {
  const progress = showAnyway ? 0 : meltProgress(letter, now);
  if (progress >= 1) {
    // Melted away: only the dashed outline of where the letter was.
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.tileEmpty;
    roundRect(ctx, x, y, size, size, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    return;
  }
  const drop = progress * 26;
  const alpha = 1 - progress * 0.75;
  ctx.save();
  ctx.globalAlpha = alpha;
  roundRect(ctx, x, y + drop, size, size, 10);
  ctx.fillStyle = celebrate ? PALETTE.tileGood : PALETTE.tile;
  ctx.fill();
  text(ctx, letter.ch, x + size / 2, y + drop + size / 2 + 2, `800 ${Math.round(size * 0.58)}px ${FONT}`, PALETTE.tileText);
  ctx.restore();
  if (progress > 0) {
    // A droplet falling from the melting tile.
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.fillStyle = PALETTE.accent2;
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size + 8 + progress * 34, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** The word's tiles in one centred row; `showAnyway` restores melted letters (the reveal). */
function drawWordTiles(ctx, state, sizeOverride) {
  const letters = state.screen === SCREEN_TITLE && state.demo ? state.demo.letters : state.letters;
  const wordLength = letters.length;
  if (wordLength === 0) return;
  const { size, gap, x0, y } = tileLayout(wordLength);
  const showAnyway = state.screen === SCREEN_REVEAL || state.screen === SCREEN_CELEBRATE;
  const celebrate = state.screen === SCREEN_CELEBRATE;
  const tileSize = sizeOverride ?? size;
  const total = wordLength * tileSize + (wordLength - 1) * gap;
  const startX = (FIELD.width - total) / 2;
  const tileY = sizeOverride ? y + 8 : y;
  letters.forEach((letter, i) => {
    drawTile(ctx, letter, startX + i * (tileSize + gap), tileY, tileSize, state.time, showAnyway, celebrate);
  });
}

function drawTopBar(ctx, state, best, muted) {
  text(ctx, `SCORE  ${state.score}`, 24, 34, `800 26px ${FONT}`, PALETTE.text, 'left');
  text(ctx, `LEVEL ${state.level}`, FIELD.width / 2, 34, `800 26px ${FONT}`, PALETTE.accent);
  const hearts = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives));
  text(ctx, hearts, FIELD.width - 248, 34, `28px ${FONT}`, PALETTE.accent2, 'right');
  const pause = pauseButton();
  roundRect(ctx, pause.x, pause.y, pause.w, pause.h, 8);
  ctx.fillStyle = PALETTE.key;
  ctx.fill();
  text(ctx, 'PAUSE', pause.x + pause.w / 2, pause.y + pause.h / 2 + 1, `700 13px ${FONT}`, PALETTE.muted);
  const sound = soundButton();
  roundRect(ctx, sound.x, sound.y, sound.w, sound.h, 8);
  ctx.fillStyle = PALETTE.key;
  ctx.fill();
  text(ctx, muted ? 'SOUND OFF' : 'SOUND ON', sound.x + sound.w / 2, sound.y + sound.h / 2 + 1, `700 13px ${FONT}`, PALETTE.muted);
}

function drawMeltBar(ctx, state) {
  const w = 420;
  const x = (FIELD.width - w) / 2;
  const y = 262;
  const fraction = state.letters.length === 0 ? 0
    : state.letters.filter((letter) => letter.meltedAt !== null).length / state.letters.length;
  roundRect(ctx, x, y, w, 10, 5);
  ctx.fillStyle = PALETTE.tileEmpty;
  ctx.fill();
  if (fraction > 0) {
    roundRect(ctx, x, y, Math.max(10, w * fraction), 10, 5);
    ctx.fillStyle = fraction > 0.66 ? PALETTE.accent2 : PALETTE.accent;
    ctx.fill();
  }
  const label = state.doubleDrip ? 'DOUBLE DRIP — MELTING TWICE AS FAST, DOUBLE POINTS!'
    : fraction > 0.66 ? 'ALMOST GONE — TYPE IT NOW!' : 'THE WORD IS MELTING…';
  text(ctx, label, FIELD.width / 2, y + 30, `700 15px ${FONT}`, state.doubleDrip ? PALETTE.accent2 : PALETTE.muted);
}

function drawAnswerRow(ctx, state) {
  const wordLength = state.word.length;
  if (wordLength === 0) return;
  const box = 54;
  const gap = 8;
  const total = wordLength * box + (wordLength - 1) * gap;
  const x0 = (FIELD.width - total) / 2;
  const y = 340;
  text(ctx, 'YOUR ANSWER', FIELD.width / 2, y - 18, `700 14px ${FONT}`, PALETTE.muted);
  for (let i = 0; i < wordLength; i += 1) {
    const x = x0 + i * (box + gap);
    const ch = state.typed[i];
    roundRect(ctx, x, y, box, box, 9);
    if (ch === undefined) {
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = PALETTE.tileEmpty;
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const right = ch === state.word[i];
      ctx.fillStyle = right ? PALETTE.tileGood : PALETTE.tileBad;
      ctx.fill();
      text(ctx, ch, x + box / 2, y + box / 2 + 2, `800 30px ${FONT}`, '#ffffff');
    }
  }
}

function drawBanner(ctx, state) {
  if (!state.banner || !state.banner.text) return;
  const color = state.banner.kind === 'good' ? PALETTE.tileGood
    : state.banner.kind === 'bad' ? PALETTE.accent2 : PALETTE.text;
  text(ctx, state.banner.text, FIELD.width / 2, 428, `800 30px ${FONT}`, color);
}

function drawKeyboard(ctx) {
  for (const key of keyboardLayout()) {
    roundRect(ctx, key.x, key.y, key.w, key.h, 9);
    ctx.fillStyle = PALETTE.key;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.stroke();
    const isBack = key.ch === 'DEL';
    text(ctx, key.ch, key.x + key.w / 2, key.y + key.h / 2 + 1, `700 ${isBack ? 17 : 22}px ${FONT}`, PALETTE.keyText);
  }
}

function drawTitle(ctx, state, best) {
  text(ctx, 'WORDMELT', FIELD.width / 2, 92, `900 84px ${FONT}`, PALETTE.accent);
  text(ctx, 'Save the word before it melts away!', FIELD.width / 2, 152, `600 24px ${FONT}`, PALETTE.text);
  // The demo word melts behind the rules, so the cover already shows the twist.
  drawWordTiles(ctx, state, 46);
  const panel = { x: 190, y: 292, w: 900, h: 268 };
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', FIELD.width / 2, panel.y + 30, `800 22px ${FONT}`, PALETTE.teal);
  const rules = [
    '1.  A word appears — read it fast.',
    '2.  Its letters melt away, one by one.',
    '3.  Type the word before it is gone.',
    '4.  A wrong guess makes a SPLASH: a letter melts at once.',
  ];
  rules.forEach((rule, i) => {
    text(ctx, rule, FIELD.width / 2, panel.y + 72 + i * 32, `600 20px ${FONT}`, PALETTE.text);
  });
  text(ctx, 'THE TWIST: the word decays while you think — memory and speed beat slow spelling.',
    FIELD.width / 2, panel.y + 212, `700 17px ${FONT}`, PALETTE.accent);
  text(ctx, 'CONTROLS: type A–Z on your keyboard or tap the on-screen keys · Backspace fixes · Esc pauses',
    FIELD.width / 2, panel.y + 240, `600 15px ${FONT}`, PALETTE.muted);
  button(ctx, actionButton(), '▶  START', PALETTE.accent, '#241a10');
  if (best > 0) text(ctx, `BEST SCORE  ${best}`, FIELD.width / 2, 682, `700 18px ${FONT}`, PALETTE.muted);
  else text(ctx, 'Press ENTER or click START', FIELD.width / 2, 682, `600 17px ${FONT}`, PALETTE.muted);
}

function drawOver(ctx, state, best) {
  text(ctx, 'GAME OVER', FIELD.width / 2, 118, `900 72px ${FONT}`, PALETTE.accent2);
  text(ctx, 'The last word melted away…', FIELD.width / 2, 176, `600 22px ${FONT}`, PALETTE.muted);
  const panel = { x: 390, y: 216, w: 500, h: 300 };
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  const rows = [
    ['FINAL SCORE', String(state.score)],
    ['WORDS SAVED', String(state.wordsSaved)],
    ['BEST STREAK', String(state.bestStreak)],
    ['ACCURACY', `${state.guesses === 0 ? 100 : Math.round((state.correctGuesses / state.guesses) * 100)}%`],
    ['BEST SCORE', String(Math.max(best, state.score))],
  ];
  rows.forEach(([label, value], i) => {
    const y = panel.y + 44 + i * 50;
    text(ctx, label, panel.x + 36, y, `700 19px ${FONT}`, PALETTE.muted, 'left');
    text(ctx, value, panel.x + panel.w - 36, y, `800 24px ${FONT}`, PALETTE.text, 'right');
  });
  const isBest = state.score > best && state.score > 0;
  if (isBest) text(ctx, '★ NEW BEST SCORE! ★', FIELD.width / 2, 556, `800 24px ${FONT}`, PALETTE.accent);
  button(ctx, actionButton(), '↻  PLAY AGAIN', PALETTE.accent, '#241a10');
  text(ctx, 'Press ENTER to play again', FIELD.width / 2, 682, `600 17px ${FONT}`, PALETTE.muted);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale);
    canvas.height = Math.round(FIELD.height * scale);
    canvas.style.width = `${canvas.width}px`;
    canvas.style.height = `${canvas.height}px`;
  }

  function draw(state, best, muted) {
    resize();
    const scale = canvas.width / FIELD.width;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    // Backdrop: a deep violet with a soft glow behind the word.
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const glow = ctx.createRadialGradient(640, 200, 40, 640, 200, 520);
    glow.addColorStop(0, 'rgba(255, 201, 77, 0.10)');
    glow.addColorStop(1, 'rgba(255, 201, 77, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    if (state.screen === SCREEN_TITLE) {
      drawTitle(ctx, state, best);
    } else if (state.screen === SCREEN_OVER) {
      drawOver(ctx, state, best);
    } else {
      drawTopBar(ctx, state, best, muted);
      text(ctx, `CATEGORY · ${state.category}`, FIELD.width / 2, 122, `700 17px ${FONT}`, PALETTE.teal);
      drawWordTiles(ctx, state);
      drawMeltBar(ctx, state);
      drawAnswerRow(ctx, state);
      drawBanner(ctx, state);
      drawKeyboard(ctx);
      text(ctx, 'Type A–Z · Backspace fixes a letter · Esc pauses', FIELD.width / 2, 692, `600 15px ${FONT}`, PALETTE.muted);
      if (state.screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(10, 6, 20, 0.72)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        text(ctx, 'PAUSED', FIELD.width / 2, 330, `900 64px ${FONT}`, PALETTE.text);
        text(ctx, 'Press Esc or click anywhere to resume', FIELD.width / 2, 396, `600 20px ${FONT}`, PALETTE.muted);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { draw, resize };
}
