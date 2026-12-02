// Rungword — bootstrap. One file, one job: start the game, run the rung
// timer, and connect input, state and rendering.
import { CONFIG } from './config.js';
import {
  newRun,
  nextWordCount,
  stepBack,
  submitWord,
  takeHint,
  timeOut,
} from './state.js';
import { FEEDBACK, bindButtons, handleKey } from './input.js';
import { renderAll } from './render.js';
import { isStaged, stagedState } from './shots.js';

// Any uncaught error is shown in the page (and in the title, so a headless
// check can see it) instead of failing silently.
window.addEventListener('error', (event) => {
  document.title = `Rungword error: ${event.message}`;
  const el = document.getElementById('fatal-error');
  if (el) el.textContent = `Something broke: ${event.message}`;
});

const params = new URLSearchParams(window.location.search);
const staged = isStaged(params);

let state = staged
  ? stagedState(params)
  : { ...newRun('AT'), screen: 'start', best: bestScore() };
let timerId = null;

function bestScore() {
  try {
    return Number(window.localStorage.getItem('rungword-best') || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest() {
  try {
    if (state.score > bestScore()) {
      window.localStorage.setItem('rungword-best', String(state.score));
    }
  } catch {
    // Private mode or no storage: the game still plays.
  }
}

function refresh() {
  if (state.screen === 'play') state.nextCount = nextWordCount(state);
  renderAll(state);
}

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  if (staged) return; // staged shots keep a frozen clock
  timerId = window.setInterval(() => {
    state.timeLeft = Math.max(0, state.timeLeft - 0.1);
    if (state.timeLeft <= 0) {
      const result = timeOut(state);
      state.feedback = result === 'lose'
        ? 'Time ran out — and that was your last life.'
        : FEEDBACK.timeout();
      state.feedbackKind = 'bad';
      if (state.screen === 'end') {
        stopTimer();
        saveBest();
      }
      refresh();
      return;
    }
    refresh();
  }, 100);
}

function doSubmit() {
  if (state.screen !== 'play') return;
  const before = state.score;
  const result = submitWord(state);
  const gained = state.score - before;
  if (result === 'ok' || result === 'win') {
    state.feedback = FEEDBACK.ok(state.current, gained);
    state.feedbackKind = 'good';
  } else if (result === 'empty') {
    state.feedback = FEEDBACK.empty();
    state.feedbackKind = '';
  } else {
    state.feedback = FEEDBACK[result](state.typed, state.current);
    state.feedbackKind = 'bad';
    state.typed = '';
  }
  if (state.screen === 'end') {
    stopTimer();
    saveBest();
    state.best = Math.max(state.best, state.score);
  } else {
    startTimer();
  }
  refresh();
}

function doHint() {
  if (state.screen !== 'play') return;
  const hint = takeHint(state);
  if (hint) {
    state.feedback = 'Hint shown below — it keeps the climb alive.';
    state.feedbackKind = 'hint';
  } else {
    state.feedback = 'No word grows from here. Step back to try another branch!';
    state.feedbackKind = 'bad';
  }
  refresh();
}

function doBack() {
  if (state.screen !== 'play') return;
  if (stepBack(state)) {
    state.feedback = 'Stepped back one rung (−1 life). Pick another branch!';
    state.feedbackKind = 'hint';
    startTimer();
    refresh();
  }
}

// Replace the run's contents in place: the bound buttons close over this
// one object, so a fresh object would leave them typing into a dead run.
function replaceState(next) {
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, next);
}

function startRun(seed) {
  stopTimer();
  const best = Math.max(state.best, bestScore());
  replaceState(newRun(seed));
  state.best = best;
  startTimer();
  refresh();
}

// Seed picker on the start screen.
document.querySelectorAll('[data-seed]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-seed]').forEach((b) => b.classList.remove('picked'));
    button.classList.add('picked');
    startRun(button.dataset.seed);
  });
});

document.getElementById('play-again')?.addEventListener('click', () => {
  stopTimer();
  replaceState({ ...newRun('AT'), screen: 'start', best: Math.max(state.best, bestScore()) });
  refresh();
});
document.getElementById('back-to-start')?.addEventListener('click', () => {
  stopTimer();
  replaceState({ ...newRun('AT'), screen: 'start', best: Math.max(state.best, bestScore()) });
  refresh();
});

const gameRoot = document.getElementById('game');
bindButtons(gameRoot, state, refresh, doSubmit);
gameRoot.addEventListener('rungword:hint', doHint);
gameRoot.addEventListener('rungword:back', doBack);

document.addEventListener('keydown', (event) => {
  if (state.screen !== 'play') return;
  if (handleKey(state, event.key, doSubmit)) {
    event.preventDefault();
    refresh();
  }
});

// Stuck check: warn when the current word has no way up at all.
if (state.screen === 'play' && nextWordCount(state) === 0) {
  state.feedback = FEEDBACK.stuck(state.current);
  state.feedbackKind = 'bad';
}

if (state.screen === 'play') startTimer();
refresh();
