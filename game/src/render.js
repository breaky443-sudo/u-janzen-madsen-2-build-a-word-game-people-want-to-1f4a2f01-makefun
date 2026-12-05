// The look of The Vowel Thief: warm paper, ink letters, and one big readable
// word at the centre. Every screen is plain DOM so the rules, the clue and the
// feedback are real text a player (and a screenshot) can read at a glance.
import { VOWELS, skeletonOf } from './words.js';
import { currentWord, displayWord, rankTitle } from './vowelGame.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createRenderer(root) {
  const app = root;
  app.innerHTML = '';

  const header = el('header', 'topbar');
  const title = el('div', 'brand', '🔍 The Vowel Thief');
  const scoreBox = el('div', 'score-box');
  scoreBox.innerHTML = '<span class="label">SCORE</span> <span id="score">0</span>';
  const timerBox = el('div', 'timer-box');
  timerBox.innerHTML = '<span class="label">TIME</span> <span id="timer">90s</span>';
  header.append(title, scoreBox, timerBox);

  const main = el('main', 'stage');
  const howto = el('section', 'howto');
  howto.innerHTML = `
    <h2>How to Play</h2>
    <p><strong>A thief stole every vowel!</strong> Each word lost its A, E, I, O, U — only its
    consonants and a clue remain. Restore the vowels, in order, to catch the thief.</p>
    <ul>
      <li><b>Type</b> a vowel key (A / E / I / O / U) or <b>click</b> a vowel button.</li>
      <li>Right vowel: <b>+10 points</b>. Wrong vowel: <b>−3 seconds</b> and your streak breaks.</li>
      <li>Restore a whole word to bank it. Two words in a row: <b>+25 streak bonus</b>, and it grows.</li>
      <li>Stuck? <b>Hint</b> reveals the next vowel for <b>−15 points</b> — but it breaks your streak.</li>
      <li><b>10 words, 90 seconds.</b> Restore them all before time runs out!</li>
    </ul>
    <p class="twist">The twist: you never see the word — only its skeleton and a clue. Your brain
    has to hear the missing sounds. That is the whole game, and it is harder than it looks.</p>`;
  const startBtn = el('button', 'big-btn', '▶ Start the Hunt');
  startBtn.id = 'start-btn';
  howto.append(startBtn);

  const play = el('section', 'play');
  const roundLine = el('div', 'round-line');
  const clue = el('p', 'clue');
  const wordRow = el('div', 'word-row');
  const feedback = el('p', 'feedback');
  const vowelRow = el('div', 'vowel-row');
  for (const v of VOWELS) {
    const btn = el('button', 'vowel-btn', v);
    btn.dataset.vowel = v;
    vowelRow.append(btn);
  }
  const nextBtn = el('button', 'big-btn next-btn', 'Next word →');
  nextBtn.id = 'next-btn';
  const hintBtn = el('button', 'hint-btn', '💡 Hint: reveal a vowel (−15 pts)');
  hintBtn.id = 'hint-btn';
  play.append(roundLine, clue, wordRow, feedback, vowelRow, hintBtn, nextBtn);

  const over = el('section', 'over');
  const overTitle = el('h2', 'over-title');
  const overScore = el('p', 'over-score');
  const overStats = el('p', 'over-stats');
  const overRank = el('p', 'over-rank');
  const againBtn = el('button', 'big-btn', '↻ Play Again');
  againBtn.id = 'again-btn';
  over.append(overTitle, overScore, overStats, overRank, againBtn);

  main.append(howto, play, over);
  app.append(header, main);

  const scoreEl = scoreBox.querySelector('#score');
  const timerEl = timerBox.querySelector('#timer');

  function paintWord(game) {
    const word = currentWord(game).word;
    const shown = displayWord(game);
    wordRow.innerHTML = '';
    let blankIndex = 0;
    for (let i = 0; i < word.length; i += 1) {
      const tile = el('span', 'tile');
      const ch = word[i];
      if (['A', 'E', 'I', 'O', 'U'].includes(ch)) {
        tile.classList.add('vowel-tile');
        const filled = game.filled[blankIndex];
        tile.textContent = filled ?? '';
        if (filled) tile.classList.add('filled');
        else if (blankIndex === game.filled.length) tile.classList.add('active');
        blankIndex += 1;
      } else {
        tile.textContent = ch;
        tile.classList.add('consonant');
      }
      wordRow.append(tile);
    }
    return shown;
  }

  return {
    startBtn,
    nextBtn,
    hintBtn,
    againBtn,
    vowelButtons: [...vowelRow.querySelectorAll('.vowel-btn')],
    draw(game, screen, best) {
      scoreEl.textContent = String(game.score);
      timerEl.textContent = `${game.secondsLeft}s`;
      timerEl.parentElement.classList.toggle('urgent', game.secondsLeft <= 15 && screen === SCREEN_PLAY);
      howto.hidden = screen !== SCREEN_TITLE;
      play.hidden = screen !== SCREEN_PLAY;
      over.hidden = screen !== SCREEN_OVER;
      if (screen === SCREEN_TITLE) {
        scoreBox.style.visibility = 'hidden';
        timerBox.style.visibility = 'hidden';
      } else {
        scoreBox.style.visibility = 'visible';
        timerBox.style.visibility = 'visible';
      }
      if (screen === SCREEN_PLAY) {
        const word = currentWord(game);
        roundLine.textContent = `Word ${game.round + 1} of ${game.words.length}  ·  ${word.category}  ·  Streak ${game.streak}🔥`;
        clue.textContent = `💡 ${word.clue}`;
        paintWord(game);
        feedback.textContent = game.feedback || `Skeleton: ${skeletonOf(word.word)} — type the missing vowels!`;
        feedback.className = `feedback ${game.feedbackKind}`;
        const solved = game.filled.length === [...word.word].filter((c) => VOWELS.includes(c)).length;
        nextBtn.style.visibility = solved ? 'visible' : 'hidden';
        hintBtn.style.visibility = solved ? 'hidden' : 'visible';
        vowelRow.querySelectorAll('.vowel-btn').forEach((b) => { b.disabled = solved; });
      }
      if (screen === SCREEN_OVER) {
        overTitle.textContent = game.win ? '🎉 Case Closed!' : '⏰ Time Up — The Thief Escaped!';
        overScore.textContent = `Score: ${game.score}  ·  Best: ${Math.max(best, game.score)}`;
        overStats.textContent = `Words restored: ${game.solved} of ${game.words.length}  ·  Mistakes: ${game.mistakes}  ·  Best streak: ${game.bestStreak}`;
        overRank.textContent = `Your rank: ${rankTitle(game.score)}`;
      }
    },
  };
}
