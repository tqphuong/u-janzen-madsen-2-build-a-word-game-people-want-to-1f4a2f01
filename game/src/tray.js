// Letterfall Chain — the falling-letter tray.
// Letters rain from the sky one at a time and land in the tray. The tray
// holds at most TRAY_MAX letters; when it overflows the oldest letter
// burns away. Vowels fall more often so words stay spellable.
import { mulberry32 } from './random.js';

export const TRAY_MAX = 10;
export const DROP_EVERY_MS = 2400;
export const START_TRAY = ['c', 'h', 'a', 'i', 'n', 'e', 'l', 't'];

// Weighted letter bag: common letters (and vowels) are likelier to fall.
const LETTER_BAG =
  'aaaaaaaaabbccddeeeeeeeeeeeeefggghhiiiiiiiiijkllllmmnnnnnnooooooooppq' +
  'rrrrrrssssttttttttttuuuuvvwwxyyz';

export function makeTray(seed) {
  const random = mulberry32(seed);
  return {
    letters: [...START_TRAY],
    random,
    nextDropAt: DROP_EVERY_MS,
    dropped: 0,
    burned: 0,
  };
}

/** One falling letter, drawn from the weighted bag. */
export function drawLetter(tray) {
  const bag = LETTER_BAG;
  return bag[Math.floor(tray.random() * bag.length)];
}

/** Drop a letter into the tray; burn the oldest when the tray is full. */
export function dropLetter(tray) {
  const letter = drawLetter(tray);
  tray.dropped += 1;
  if (tray.letters.length >= TRAY_MAX) {
    tray.letters.shift();
    tray.burned += 1;
  }
  tray.letters.push(letter);
  return letter;
}

/** Remove the letters of a played word from the tray (first match each). */
export function takeLetters(tray, word) {
  for (const letter of word) {
    const index = tray.letters.indexOf(letter);
    if (index !== -1) tray.letters.splice(index, 1);
  }
}

/** Replace the whole tray with fresh letters (the Refresh button). */
export function refreshTray(tray) {
  tray.letters = [];
  for (let i = 0; i < 8; i += 1) tray.letters.push(drawLetter(tray));
}
