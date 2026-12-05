// Keyboard and mouse input, as a queue of actions the main loop drains each frame.
// Clicks are hit-tested against the same layout the renderer draws (config.js), so a key
// or button only answers when the player actually taps what they see.
import { FIELD, actionButton, keyboardLayout, pauseButton, soundButton } from './config.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

export const ACTION_LETTER = 'letter';
export const ACTION_BACKSPACE = 'backspace';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_SOUND = 'sound';

export function createInput(canvas) {
  const queue = [];

  function push(action, value) {
    queue.push({ action, value });
  }

  function drain() {
    const actions = queue.splice(0, queue.length);
    return actions;
  }

  function pointIn(rect, x, y) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  /** Canvas pixels (device space) back to the logical 1280x720 field. */
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function onKeyDown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    // Escape pauses: P is a letter of the alphabet, so it must type like any other.
    if (key === 'Escape') {
      push(ACTION_PAUSE);
      event.preventDefault();
    } else if (/^[a-zA-Z]$/.test(key)) {
      push(ACTION_LETTER, key.toUpperCase());
      event.preventDefault();
    } else if (key === 'Backspace') {
      push(ACTION_BACKSPACE);
      event.preventDefault();
    } else if (key === 'Enter') {
      push(ACTION_CONFIRM);
      event.preventDefault();
    }
  }

  function onPointerDown(event) {
    const { x, y } = toLogical(event);
    if (pointIn(soundButton(), x, y)) {
      push(ACTION_SOUND);
      return;
    }
    if (pointIn(pauseButton(), x, y)) {
      push(ACTION_PAUSE);
      return;
    }
    const screen = canvas.dataset.screen ?? SCREEN_TITLE;
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (pointIn(actionButton(), x, y)) push(ACTION_CONFIRM);
      return;
    }
    if (screen === SCREEN_PAUSED) {
      push(ACTION_PAUSE);
      return;
    }
    if (screen === SCREEN_PLAY) {
      for (const key of keyboardLayout()) {
        if (pointIn(key, x, y)) {
          if (key.ch === 'DEL') push(ACTION_BACKSPACE);
          else push(ACTION_LETTER, key.ch);
          return;
        }
      }
    }
  }

  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('pointerdown', onPointerDown);

  return { drain };
}
