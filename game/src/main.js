// Letterfall Chain — the game itself: state, the 90-second loop, and the
// verbs the input layer calls (start / submit / clear / hint / refresh).
// A word is accepted only when chain.js says so; the tray and the timer
// live in tray.js and the clock below.
import { ROUND_SECONDS, nextChainLetter, pointsFor, refusalFor } from './chain.js';
import { dropLetter, makeTray, refreshTray, takeLetters } from './tray.js';
import { wordsStartingWith } from './wordbook.js';
import { bindInput, currentWord } from './input.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, renderGame } from './render.js';
import { stageShot } from './shots.js';

const REFRESH_COST = 25;
const TICK_MS = 100;

function freshState() {
  return {
    screen: SCREEN_TITLE,
    score: 0,
    best: 0,
    chain: [],
    chainLetter: null,
    picked: [],
    tray: makeTray(20261203),
    timeLeft: ROUND_SECONDS * 1000,
    feedback: null,
    fallingLetter: null,
    nextDropIn: 2400,
    stats: { longestWord: '', dropped: 0, burned: 0 },
  };
}

export function startGame() {
  const root = document.getElementById('app');
  const state = freshState();
  let timer = null;

  function render() {
    renderGame(root, state);
  }

  function stopClock() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  function endRound() {
    stopClock();
    state.screen = SCREEN_OVER;
    state.best = Math.max(state.best, state.score);
    try {
      localStorage.setItem('letterfall-chain-best', String(state.best));
    } catch {
      // Private mode: the best score simply does not persist.
    }
    render();
  }

  function tick() {
    state.timeLeft -= TICK_MS;
    state.nextDropIn -= TICK_MS;
    if (state.nextDropIn <= 0) {
      const letter = dropLetter(state.tray);
      state.stats.dropped += 1;
      state.stats.burned = state.tray.burned;
      state.fallingLetter = letter;
      state.nextDropIn = 2400;
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endRound();
      return;
    }
    render();
  }

  const actions = {
    render,
    start() {
      stopClock();
      const best = state.best;
      Object.assign(state, freshState());
      state.best = best;
      state.screen = SCREEN_PLAY;
      state.fallingLetter = state.tray.letters[state.tray.letters.length - 1];
      timer = setInterval(tick, TICK_MS);
      render();
    },
    submit() {
      const word = currentWord(state);
      const trayLetters = state.tray.letters;
      const refusal = refusalFor(word, state.chainLetter, trayLetters);
      if (refusal) {
        state.feedback = { kind: 'bad', text: `✗ ${refusal}` };
        state.picked = [];
        render();
        return;
      }
      const points = pointsFor(word, state.chain.length);
      takeLetters(state.tray, word);
      state.chain.push({ word, points });
      state.score += points;
      if (word.length > state.stats.longestWord.length) state.stats.longestWord = word;
      state.chainLetter = nextChainLetter(word);
      state.picked = [];
      state.feedback = {
        kind: 'good',
        text: `✓ ${word.toUpperCase()} +${points}! Chain ×${state.chain.length} — next word starts with “${state.chainLetter.toUpperCase()}”.`,
      };
      render();
    },
    clear() {
      state.picked = [];
      render();
    },
    hint() {
      if (!state.chainLetter) {
        state.feedback = { kind: 'hint', text: '💡 Any word from the tray works for the first word — try CHAIN.' };
      } else {
        const options = wordsStartingWith(state.chainLetter).slice(0, 5);
        state.feedback = {
          kind: 'hint',
          text: options.length
            ? `💡 Words starting with ${state.chainLetter.toUpperCase()}: ${options.map((w) => w.toUpperCase()).join(', ')} — spell one from the tray.`
            : `💡 No wordbook word starts with ${state.chainLetter.toUpperCase()} — refresh the tray.`,
        };
      }
      render();
    },
    refresh() {
      if (state.score < REFRESH_COST && state.chain.length > 0) {
        state.feedback = { kind: 'bad', text: `✗ Refresh costs ${REFRESH_COST} points — you have ${state.score}.` };
        render();
        return;
      }
      refreshTray(state.tray);
      state.score = Math.max(0, state.score - REFRESH_COST);
      state.picked = [];
      state.feedback = { kind: 'hint', text: `↻ Fresh letters rained in (−${REFRESH_COST} pts).` };
      render();
    },
  };

  try {
    state.best = Number(localStorage.getItem('letterfall-chain-best') ?? 0) || 0;
  } catch {
    state.best = 0;
  }

  // ?shot=start|play|end renders a fixed, real scene for screenshots.
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot) {
    stageShot(shot, state);
    render();
    return { state, actions };
  }

  bindInput(root, state, actions);
  render();
  return { state, actions };
}

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('shot')) {
    // Screenshot mode: stage the scene without the clock or input.
    const root = document.getElementById('app');
    const state = freshState();
    stageShot(params.get('shot'), state);
    renderGame(root, state);
    return;
  }
  startGame();
});
