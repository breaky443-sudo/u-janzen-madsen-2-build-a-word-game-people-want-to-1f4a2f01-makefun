[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/breaky443-sudo/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-makefun/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/breaky443-sudo/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-makefun/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen.svg)](game/index.html)
[![Offline](https://img.shields.io/badge/offline-static%20files-blue.svg)](game/index.html)

# The Vowel Thief 🔍

A thief stole every vowel! Each word lost its A, E, I, O, U — only its consonants
and a clue remain. Restore the vowels, in order, to catch the thief.

## How to play

- **Type** a vowel key (A / E / I / O / U) or **click** a vowel button to fill the
  next blank in the word.
- Right vowel: **+10 points**. Wrong vowel: **−3 seconds** and your streak breaks.
- Restore a whole word to bank it. Two words in a row: **+25 streak bonus**,
  growing with each further word in the streak.
- Stuck? **Hint** reveals the next vowel for **−15 points** — but it breaks
  your streak.
- **10 words, 90 seconds.** Restore them all before time runs out to close the case.

## The twist

You never see the word — only its skeleton (e.g. `C_MP_T_R`) and a clue
("A machine that runs programs"). Your brain has to hear the missing sounds.
That is the whole game, and it is harder than it looks.

## Controls

Keyboard: A / E / I / O / U to guess, H for a hint, Enter for next word, Space to start.
Mouse: click the vowel buttons, Start, Next word, Play Again.

## Run it

Serve `game/` with any static server (e.g. `node serve.ts`) and open
`http://localhost:8080` in desktop Chrome. No install, no network, no build step.

## Files

- `game/index.html` — the page
- `game/style.css` — warm paper look
- `game/src/words.js` — word bank (40 words with clues)
- `game/src/vowelGame.js` — the rules, as pure state
- `game/src/render.js` — DOM rendering
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|end`)
- `game/src/main.js` — boot, input, clock
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
