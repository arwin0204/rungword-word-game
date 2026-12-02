// Rungword — what the player sees. One file, one job: turn the state into
// DOM (tiles, timer bar, ladder trail, feedback) and nothing else.
import { CONFIG } from './config.js';
import { letterCounts } from './words.js';

const $ = (id) => document.getElementById(id);

function showOnly(id) {
  for (const name of ['screen-start', 'screen-play', 'screen-end']) {
    const el = $(name);
    if (el) el.hidden = name !== id;
  }
}

function tile(letter, cls) {
  const span = document.createElement('span');
  span.className = `tile ${cls || ''}`.trim();
  span.textContent = letter;
  return span;
}

// The current word as tiles, with the letters the player has already typed
// lit up, so the "use every letter + 1 new" rule is visible at a glance.
function renderBank(state) {
  const bank = $('letter-bank');
  if (!bank) return;
  bank.textContent = '';
  const typedCounts = letterCounts(state.typed);
  const used = {};
  for (const ch of state.current) {
    used[ch] = (used[ch] || 0) + 1;
    const spent = (typedCounts[ch] || 0) >= used[ch];
    bank.appendChild(tile(ch, spent ? 'used' : 'bank'));
  }
  // The slot for the one new letter: dashed while empty, amber once typed.
  const counts = letterCounts(state.current);
  let newLetter = '';
  for (const ch of state.typed) {
    if ((letterCounts(state.typed)[ch] || 0) > (counts[ch] || 0)) {
      newLetter = ch;
      break;
    }
  }
  const slot = tile(newLetter || '+', newLetter ? 'new-letter' : 'new-slot');
  slot.title = 'the one new letter';
  bank.appendChild(slot);
}

function renderTyped(state) {
  const row = $('typed-row');
  if (!row) return;
  row.textContent = '';
  const target = state.current.length + 1;
  for (let i = 0; i < target; i++) {
    row.appendChild(tile(state.typed[i] || '', state.typed[i] ? 'typed' : 'empty'));
  }
}

function renderLadder(state) {
  const trail = $('ladder-trail');
  if (!trail) return;
  trail.textContent = '';
  state.ladder.forEach((word, i) => {
    if (i > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'ladder-arrow';
      arrow.textContent = '→';
      trail.appendChild(arrow);
    }
    const chip = document.createElement('span');
    chip.className = `ladder-word${i === state.ladder.length - 1 ? ' current' : ''}`;
    chip.textContent = word;
    trail.appendChild(chip);
  });
}

function renderFeedback(state) {
  const el = $('feedback');
  if (!el) return;
  el.textContent = state.feedback;
  el.className = `feedback ${state.feedbackKind || ''}`.trim();
  const hint = $('hint-line');
  if (hint) {
    hint.textContent = state.hint
      ? `Hint: try ${state.hint} (−10 points)`
      : '';
  }
}

function renderHud(state) {
  const set = (id, value) => {
    const el = $(id);
    if (el) el.textContent = value;
  };
  set('hud-score', state.score);
  set('hud-rung', `${Math.min(state.rung, CONFIG.totalRungs)} / ${CONFIG.totalRungs}`);
  set('hud-lives', '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, CONFIG.lives - state.lives)));
  set('hud-time', `${Math.ceil(state.timeLeft)}s`);
  set('hud-next-count', `${state.nextCount ?? ''}`);
  const bar = $('timer-bar');
  if (bar) {
    const frac = Math.max(0, state.timeLeft / CONFIG.secondsPerRung);
    bar.style.width = `${frac * 100}%`;
    bar.className = `timer-fill${frac < 0.25 ? ' low' : ''}`;
  }
  const back = document.querySelector('[data-action="back"]');
  if (back) back.disabled = state.ladder.length < 2 || state.lives <= 1;
}

export function renderStart(state) {
  showOnly('screen-start');
  const best = $('start-best');
  if (best) {
    best.textContent = state.best > 0 ? `Best score so far: ${state.best}` : '';
  }
}

export function renderPlay(state) {
  showOnly('screen-play');
  renderHud(state);
  renderLadder(state);
  renderBank(state);
  renderTyped(state);
  renderFeedback(state);
}

export function renderEnd(state) {
  showOnly('screen-end');
  const title = $('end-title');
  if (title) {
    title.textContent = state.won
      ? 'You climbed the whole ladder!'
      : 'Out of lives — the ladder wins this time.';
    title.className = state.won ? 'end-title win' : 'end-title lose';
  }
  const score = $('end-score');
  if (score) score.textContent = `${state.score} points`;
  const best = $('end-best');
  if (best) {
    best.textContent = state.best > 0 ? `Best on this machine: ${state.best}` : '';
  }
  const list = $('end-ladder');
  if (list) {
    list.textContent = '';
    state.ladder.forEach((word, i) => {
      const chip = document.createElement('span');
      chip.className = 'ladder-word';
      chip.textContent = word;
      list.appendChild(chip);
      if (i < state.ladder.length - 1) {
        const arrow = document.createElement('span');
        arrow.className = 'ladder-arrow';
        arrow.textContent = '→';
        list.appendChild(arrow);
      }
    });
  }
  const note = $('end-note');
  if (note) {
    note.textContent = state.won
      ? `Seven words, each one letter longer, each keeping every letter before it. Top of the ladder!`
      : `You reached rung ${state.rung} of ${CONFIG.totalRungs}. The hint button shows a word that keeps the climb alive — try it next run!`;
  }
}

export function renderAll(state) {
  if (state.screen === 'start') renderStart(state);
  else if (state.screen === 'play') renderPlay(state);
  else renderEnd(state);
}
