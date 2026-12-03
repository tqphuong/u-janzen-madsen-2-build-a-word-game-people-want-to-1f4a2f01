// Letterfall Chain — the screenshot scenes behind ?shot=start|play|end.
// Each scene is a real game state, built by playing the real rules forward
// with a fixed seed, so the frame is what a short game really looks like.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { nextChainLetter, pointsFor } from './chain.js';
import { dropLetter, makeTray, takeLetters } from './tray.js';

/** Play a word through the real rules: score it, take its letters, chain on. */
function playWord(state, word) {
  const points = pointsFor(word, state.chain.length);
  takeLetters(state.tray, word);
  state.chain.push({ word, points });
  state.score += points;
  if (word.length > state.stats.longestWord.length) state.stats.longestWord = word;
  state.chainLetter = nextChainLetter(word);
}

/**
 * Set `state` to the named scene (start, play or end; any other name is
 * start). The play scene is mid-round: three chained words already played,
 * a fourth half-spelled, letters still raining. The end scene is the same
 * chain played out to a full round's score.
 */
export function stageShot(name, state) {
  if (name !== 'play' && name !== 'end') {
    state.screen = SCREEN_TITLE;
    state.best = 140;
    return state;
  }
  state.screen = SCREEN_PLAY;
  state.tray = makeTray(20261203);
  // Rain a few extra letters in, as a real round would have by now.
  for (let i = 0; i < 4; i += 1) {
    dropLetter(state.tray);
    state.stats.dropped += 1;
  }
  state.fallingLetter = 'r';
  state.nextDropIn = 1200;
  // A real chain, each word starting with the last letter of the one before.
  playWord(state, 'chain');
  playWord(state, 'nest');
  playWord(state, 'train');
  if (name === 'play') {
    state.timeLeft = 47000;
    // A fourth word half-spelled on the tray: N-A-P picked, feedback live.
    state.tray.letters = ['n', 'a', 'p', 'e', 's', 't', 'o', 'r', 'i', 'l'];
    state.picked = [0, 1, 2];
    state.feedback = {
      kind: 'good',
      text: '✓ TRAIN +70! Chain ×3 — next word starts with “N”.',
    };
    return state;
  }
  playWord(state, 'nap');
  playWord(state, 'pear');
  playWord(state, 'rain');
  state.screen = SCREEN_OVER;
  state.timeLeft = 0;
  state.best = state.score;
  state.stats.dropped = 31;
  return state;
}
