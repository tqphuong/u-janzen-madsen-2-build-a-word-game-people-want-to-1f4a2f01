// Letterfall Chain — the chain rule and the scoring, kept pure so the
// screenshot scenes and the live game judge a word the same way.
import { isRealWord } from './wordbook.js';

export const MIN_WORD_LENGTH = 3;
export const ROUND_SECONDS = 90;
export const CHAIN_BONUS_PER_LINK = 5;

/**
 * Why a word is refused, or null when it is accepted.
 * `chainLetter` is the letter the next word must start with (null = any word).
 */
export function refusalFor(word, chainLetter, usedLetters) {
  const lower = word.toLowerCase();
  if (lower.length < MIN_WORD_LENGTH) return 'Too short — words need 3+ letters.';
  if (chainLetter && lower[0] !== chainLetter) {
    return `Breaks the chain — it must start with “${chainLetter.toUpperCase()}”.`;
  }
  if (!isRealWord(lower)) return 'Not in the wordbook — try another word.';
  if (usedLetters && !canSpell(lower, usedLetters)) {
    return 'Those letters are not on the tray.';
  }
  return null;
}

/** True when every letter of `word` is present in the tray (by count). */
export function canSpell(word, trayLetters) {
  const available = {};
  for (const letter of trayLetters) available[letter] = (available[letter] ?? 0) + 1;
  for (const letter of word) {
    if (!available[letter]) return false;
    available[letter] -= 1;
  }
  return true;
}

/**
 * Points for an accepted word: 10 per letter, plus a chain bonus that
 * grows with the streak (5 per link), plus a length bonus for long words.
 */
export function pointsFor(word, chainLength) {
  const lengthBonus = word.length >= 6 ? 20 : word.length >= 5 ? 10 : 0;
  return word.length * 10 + chainLength * CHAIN_BONUS_PER_LINK + lengthBonus;
}

/** The letter the next word must start with: the last letter of `word`. */
export function nextChainLetter(word) {
  return word[word.length - 1].toLowerCase();
}
