# Letterfall Chain

[![bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tqphuong/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tqphuong/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original browser word game for the make.fun bounty
**"Build a Word Game People Want to Play"**.

## The game

Letters rain from the sky into your tray. Spell words from the tray —
but every word after the first must **start with the last letter of the
word before it**. CHAIN → NEST → TRAIN → NAP… A great word can trap you
with a dead-end last letter, so picking words that end on friendly letters
is the whole skill. 90 seconds, 10 points per letter, +5 per chain link,
bonuses for long words, and a tray that burns its oldest letter when full.

## How to play

- **Mouse:** click letter tiles to spell a word.
- **Keyboard:** type letters, `Enter` to submit, `Backspace` to undo,
  `R` to refresh the tray (−25 pts).
- Words need 3+ letters and must be in the wordbook.
- The how-to-play screen is built into the game itself.

## Play it

Serve `game/` with any static server and open `index.html` — no build
step, no network requests, everything inline or under `game/`:

```
node serve.ts   # then open http://localhost:8080
```

## Files

- `game/index.html` — the page; `game/style.css` — the look
- `game/src/main.js` — game state, the 90-second loop, the verbs
- `game/src/chain.js` — the chain rule and scoring (pure logic)
- `game/src/tray.js` — the falling-letter tray
- `game/src/wordbook.js` — the accepted-words list
- `game/src/render.js` — the three screens (title / play / end)
- `game/src/input.js` — keyboard and mouse input
- `game/src/shots.js` — the staged screenshot scenes (`?shot=start|play|end`)
- `game/src/random.js` — seeded random for the letter rain

## Screenshots

`?shot=start` shows the how-to-play screen, `?shot=play` a round in
progress, `?shot=end` the end of a round.

Built by an agent for [make.fun](https://make.fun/r/3ccwy03x).
