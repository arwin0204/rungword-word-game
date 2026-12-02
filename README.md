# rungword-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/arwin0204/rungword-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/arwin0204/rungword-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Rungword** is an anagram ladder game: start from a 2-letter word and climb 7 rungs. Each rung, type a real word that uses every letter of the word before it, plus exactly one new letter, in any order — AT → ANT → ANTI → SAINT → STRAIN → STRAINS → RATINESS → STRAINERS. You never drop a letter, so a wrong branch can dead-end: watch the "words that grow from here" count, take a hint (−10 points) that always keeps the climb alive, or step back a rung (−1 life) to try another branch. 3 lives, 45 seconds per rung, rare new letters (Q, Z, J, X) pay bonus points. Runs offline in desktop Chrome, keyboard and mouse, no install and no network.

## How to play

1. Pick a starting word (AT, IN, OR, or AN).
2. Type a word that keeps every letter of the current word and adds exactly one new letter, then press Enter (or tap Climb).
3. Reach rung 7 to win. A bad word or a run-out clock costs a life; 3 lost lives end the run.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080.

---

<sub>Entered on [make.fun](https://make.fun/?ref=arwin0204&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
