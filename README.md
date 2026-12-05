# Wordmelt — Save the Word Before It Melts Away

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/624436838/build-a-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/624436838/build-a-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for the make.fun bounty
**“Build a Word Game People Want to Play”**. One HTML page, no install, no network:
serve `game/` and open `index.html` in desktop Chrome.

## The twist

Most word games give you a puzzle and all the time in the world. In Wordmelt the
word itself is **decaying while you think**: a word appears in big tiles, then its
letters melt away one by one, at random. Read it fast, remember it, and type it
before it is gone. A category clue (“ANIMAL”, “FOOD”, “SPACE”…) stays on screen, so
even after letters vanish you can rebuild the word from what is left plus the clue —
memory and speed beat slow spelling.

## How to play

1. A word appears — read it fast.
2. Its letters melt away, one by one.
3. Type the word before it is gone.
4. A wrong guess makes a SPLASH: a letter melts at once.

- Every letter you type lights up green when it matches that spot in the word, red
  when it does not.
- Saving a word scores 10 points per letter, plus 5 per letter still on screen, plus
  a streak bonus; saving it before any letter melts pays a **PERFECT SAVE** bonus.
- Every 5th round is a **DOUBLE DRIP**: the melt runs twice as fast and the points
  double.
- Every 4 words saved, the level rises: longer words, faster melt.
- If a word melts away completely you lose a life. Three lives — then game over.
  Your best score is kept in the browser.

## Controls

- **Keyboard:** type A–Z to spell the word (the answer submits itself when it is
  full), Backspace fixes a letter, **Esc** pauses, **Enter** starts / plays again.
- **Mouse:** tap the on-screen keyboard, click START / PLAY AGAIN, click PAUSE to
  pause (click anywhere to resume), or click the SOUND toggle in the top-right corner.

## How to run

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Then open <http://localhost:8080>. No build step, no network requests, no assets
outside `game/`. `?seed=N` fixes the word order and melt order;
`?shot=start|play|end&seed=1` stages the three screenshot scenes.

## Structure

- `game/index.html` — the page: one canvas, one module script.
- `game/src/main.js` — boot and the one loop (input → fixed-step world → render).
- `game/src/world.js` — the whole game as pure state: words, melting, typing,
  scoring, lives, levels. No DOM here, so it can be tested on its own.
- `game/src/words.js` — the word list with category clues, in bands by length.
- `game/src/render.js` — everything the player sees, painted from the world state.
- `game/src/input.js` — keyboard and mouse input as a queue of actions.
- `game/src/shots.js` — the deterministic screenshot scenes and their autopilot.
- `game/src/config.js` — tuning numbers, colours and screen layout.
- `game/src/random.js` — seeded random numbers (mulberry32).
- `game/src/sound.js` — tiny synthesized sounds (WebAudio, no audio files).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the dossier house's library, unchanged from the kit.
- `screenshots/` — 1-start (how to play), 2-play (a round mid-melt), 3-end (game over).

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=b0yva5b9&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
