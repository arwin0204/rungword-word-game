// Rungword — game tuning. One file, one job: every number that shapes a round.
export const CONFIG = {
  totalRungs: 7, // climb 7 rungs to win; the word grows by one letter per rung
  secondsPerRung: 45, // countdown per rung; running out costs a life
  lives: 3, // three bad words (or timeouts) end the run
  pointsPerLetter: 10, // base score for a word = its length x this
  streakBonus: 25, // extra points for each correct word in a row after the first
  // Bonus points for the one new letter a word adds (rare letters pay more).
  letterBonus: {
    A: 0, B: 3, C: 2, D: 1, E: 0, F: 3, G: 2, H: 2, I: 0, J: 8, K: 5, L: 1,
    M: 2, N: 1, O: 0, P: 2, Q: 10, R: 1, S: 1, T: 0, U: 1, V: 4, W: 4, X: 8,
    Y: 3, Z: 10,
  },
  // Seeds the run can start from; each one is verified to have a 10-rung chain
  // in words.js (see the chain check in the build notes).
  seeds: ['AT', 'IN', 'OR', 'AN'],
};
