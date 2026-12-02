// Rungword — player input. One file, one job: keyboard and mouse controls,
// turned into calls on the state (type a letter, erase, submit, hint, step
// back, start again). No game rules live here.
import { CONFIG } from './config.js';

// Feedback lines the player sees after each submit, in plain language.
export const FEEDBACK = {
  ok: (word, pts) => `Yes! ${word} climbs the ladder. +${pts} points.`,
  win: (word, pts) => `Yes! ${word} climbs the ladder. +${pts} points.`,
  'bad-word': (typed) => `${typed} is not in the dictionary. One life lost.`,
  'bad-length': (typed, current) =>
    `${typed} must be ${current.length + 1} letters long (all of ${current} + 1 new letter). One life lost.`,
  'bad-letters': (typed, current) =>
    `${typed} must use every letter of ${current} plus exactly one new letter. One life lost.`,
  empty: () => 'Type a word first, then press Enter.',
  timeout: () => 'Time ran out on this rung. One life lost.',
  stuck: (current) => `No word grows from ${current}. Step back or take a hint!`,
};

export function typeLetter(state, letter) {
  const maxLen = state.current.length + 1;
  if (state.typed.length >= maxLen) return;
  if (!/^[A-Z]$/.test(letter)) return;
  state.typed += letter;
  state.feedback = '';
  state.feedbackKind = '';
}

export function eraseLetter(state) {
  state.typed = state.typed.slice(0, -1);
}

// The alphabet row and the keyboard both feed through here.
export function handleKey(state, key, submit) {
  if (key === 'Enter') {
    submit();
    return true;
  }
  if (key === 'Backspace') {
    eraseLetter(state);
    return true;
  }
  if (/^[a-zA-Z]$/.test(key)) {
    typeLetter(state, key.toUpperCase());
    return true;
  }
  return false;
}

// Wire the on-screen alphabet, Enter and Backspace buttons to the state.
// `onChange` re-renders after every press.
export function bindButtons(root, state, onChange, submit) {
  root.querySelectorAll('[data-letter]').forEach((button) => {
    button.addEventListener('click', () => {
      typeLetter(state, button.dataset.letter);
      onChange();
    });
  });
  const enter = root.querySelector('[data-action="enter"]');
  if (enter) {
    enter.addEventListener('click', () => submit());
  }
  const erase = root.querySelector('[data-action="erase"]');
  if (erase) {
    erase.addEventListener('click', () => {
      eraseLetter(state);
      onChange();
    });
  }
  const hint = root.querySelector('[data-action="hint"]');
  if (hint) {
    hint.addEventListener('click', () => {
      // Handled by the caller (needs the state module's takeHint).
      root.dispatchEvent(new CustomEvent('rungword:hint'));
    });
  }
  const back = root.querySelector('[data-action="back"]');
  if (back) {
    back.addEventListener('click', () => {
      root.dispatchEvent(new CustomEvent('rungword:back'));
    });
  }
}
