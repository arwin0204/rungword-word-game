// Rungword — staged states for screenshots. One file, one job: read
// ?shot=start|play|end (and ?seed=) and build the exact state the
// screenshot shows, so every shot is a real render of the running game.
// Deterministic: no timers run and no randomness is used here.
import { CONFIG } from './config.js';
import { newRun } from './state.js';

export function stagedState(params) {
  const shot = params.get('shot') || 'start';
  const seed = (params.get('seed') || 'AT').toUpperCase();
  const state = newRun(CONFIG.seeds.includes(seed) ? seed : 'AT');
  state.best = 812;
  if (shot === 'start') {
    state.screen = 'start';
    return state;
  }
  if (shot === 'play') {
    // Mid-climb: three rungs done, typing the fourth word.
    state.ladder = ['AT', 'ART', 'ARTS', 'STAIR'];
    state.current = 'STAIR';
    state.rung = 4;
    state.score = 150;
    state.streak = 2;
    state.lives = 3;
    state.timeLeft = 28;
    state.typed = 'TRAI';
    state.feedback = 'Good climb! Keep every letter of STAIR, add one new letter.';
    state.feedbackKind = 'good';
    state.screen = 'play';
    return state;
  }
  if (shot === 'play2') {
    // The moment just after a correct word lands, with the hint showing.
    state.ladder = ['AT', 'ART', 'ARTS', 'STAIR', 'TRAILS'];
    state.current = 'TRAILS';
    state.rung = 5;
    state.score = 235;
    state.streak = 3;
    state.lives = 2;
    state.timeLeft = 41;
    state.typed = '';
    state.feedback = 'Yes! TRAILS climbs the ladder. +85 points.';
    state.feedbackKind = 'good';
    state.hint = 'RETAILS';
    state.screen = 'play';
    return state;
  }
  // 'end': a finished, won run.
  state.ladder = ['AT', 'ANT', 'ANTI', 'SAINT', 'STRAIN', 'STRAINS', 'RATINESS', 'STRAINERS'];
  state.current = 'STRAINERS';
  state.rung = CONFIG.totalRungs;
  state.score = 812;
  state.streak = 7;
  state.lives = 2;
  state.timeLeft = 12;
  state.screen = 'end';
  state.won = true;
  return state;
}

// True when the page was opened for a staged screenshot: the timer stays
// frozen so the shot is the same every time.
export function isStaged(params) {
  return params.has('shot');
}
