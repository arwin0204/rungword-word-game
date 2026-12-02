// Rungword — the game state. One file, one job: what a run is, and the
// rules that move it forward (start, submit a word, lose a life, win, lose).
import { CONFIG } from './config.js';
import { addedLetter, isLadderStep, legalNextWords } from './words.js';

// Longest chain of legal steps from a word (memoised; the dictionary is a
// DAG because every step adds exactly one letter).
const chainMemo = new Map();
export function longestChainFrom(word) {
  if (chainMemo.has(word)) return chainMemo.get(word);
  let best = [word];
  for (const next of legalNextWords(word)) {
    const chain = longestChainFrom(next);
    if (chain.length + 1 > best.length) best = [word, ...chain];
  }
  chainMemo.set(word, best);
  return best;
}

// A next word is "live" when a full climb to the top is still possible
// from it with the rungs that remain.
export function liveNextWords(word, rungsLeft) {
  return legalNextWords(word).filter(
    (next) => longestChainFrom(next).length - 1 >= rungsLeft,
  );
}

export function newRun(seed) {
  return {
    screen: 'play', // 'start' | 'play' | 'end'
    seed,
    current: seed, // word the next word must grow from
    ladder: [seed], // every word climbed so far, seed first
    rung: 1, // 1..totalRungs; rung n needs a word of seed.length + n letters
    lives: CONFIG.lives,
    score: 0,
    streak: 0, // correct words in a row
    timeLeft: CONFIG.secondsPerRung,
    typed: '', // what the player has typed for this rung
    feedback: '',
    feedbackKind: '', // '' | 'good' | 'bad' | 'hint'
    hint: '', // the hint word currently shown ('' when none)
    won: false,
    best: 0, // best score on this machine (localStorage, offline)
  };
}

// Points for a correct word: length x rate, plus a bonus for the new
// letter's rarity, plus a streak bonus.
export function pointsFor(word, newLetter, streak) {
  return (
    word.length * CONFIG.pointsPerLetter +
    (CONFIG.letterBonus[newLetter] || 0) +
    (streak > 0 ? CONFIG.streakBonus : 0)
  );
}

// Submit the typed word. Returns 'ok' | 'bad-word' | 'bad-length' |
// 'bad-letters' | 'empty'; the caller renders the feedback.
export function submitWord(state) {
  const typed = state.typed.trim().toUpperCase();
  if (typed === '') return 'empty';
  const check = isLadderStep(state.current, typed);
  if (!check.ok) {
    state.lives -= 1;
    state.streak = 0;
    if (state.lives <= 0) {
      state.screen = 'end';
      state.won = false;
    }
    return check.reason === 'not-a-word'
      ? 'bad-word'
      : check.reason === 'length'
        ? 'bad-length'
        : 'bad-letters';
  }
  const letter = addedLetter(state.current, typed);
  state.score += pointsFor(typed, letter, state.streak);
  state.streak += 1;
  state.ladder.push(typed);
  state.current = typed;
  state.typed = '';
  state.hint = '';
  state.timeLeft = CONFIG.secondsPerRung;
  if (state.rung >= CONFIG.totalRungs) {
    state.screen = 'end';
    state.won = true;
    return 'win';
  }
  state.rung += 1;
  return 'ok';
}

// A rung's timer ran out: lose a life, reset the clock, stay on the rung.
export function timeOut(state) {
  state.lives -= 1;
  state.streak = 0;
  state.typed = '';
  state.hint = '';
  state.timeLeft = CONFIG.secondsPerRung;
  if (state.lives <= 0) {
    state.screen = 'end';
    state.won = false;
    return 'lose';
  }
  return 'timeout';
}

// Step back to the previous word (costs one life). Only possible after
// at least one climb; lets a player escape a branch with no way up.
export function stepBack(state) {
  if (state.ladder.length < 2 || state.lives <= 1) return false;
  state.ladder.pop();
  state.current = state.ladder[state.ladder.length - 1];
  state.rung -= 1;
  state.lives -= 1;
  state.streak = 0;
  state.typed = '';
  state.hint = '';
  state.timeLeft = CONFIG.secondsPerRung;
  return true;
}

// How many legal next words exist from the current word (shown to the
// player, so a rung never feels like a blind guess).
export function nextWordCount(state) {
  return legalNextWords(state.current).length;
}

// A hint costs 10 points and shows one next word that still leaves a
// full climb to the top possible.
export function takeHint(state) {
  const rungsLeft = CONFIG.totalRungs - state.rung;
  const live = liveNextWords(state.current, rungsLeft);
  const pool = live.length > 0 ? live : legalNextWords(state.current);
  if (pool.length === 0) return '';
  state.hint = pool[Math.floor(Math.random() * pool.length)];
  state.score = Math.max(0, state.score - 10);
  return state.hint;
}
