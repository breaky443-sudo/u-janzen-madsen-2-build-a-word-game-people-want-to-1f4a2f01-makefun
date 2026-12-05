// Boot and the one loop for The Vowel Thief: title -> play -> over, with a
// one-second clock, keyboard vowels (A E I O U) and clickable vowel buttons.
// ?seed=N fixes the word order. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady.
import { createGame, guessVowel, nextRound, revealVowel, tick } from './vowelGame.js';
import { VOWELS } from './words.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

function mulberry32(a) {
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const app = document.getElementById('app');
const status = document.getElementById('status');
const game = createGame(mulberry32(seed));
const renderer = createRenderer(app);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem('vowel-thief-best') ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem('vowel-thief-best', String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let timerId = null;

  function announce(message) {
    status.textContent = message;
  }

  function startClock() {
    stopClock();
    timerId = window.setInterval(() => {
      if (screen !== SCREEN_PLAY) return;
      if (tick(game)) endGame();
      renderer.draw(game, screen, best);
    }, 1000);
  }

  function stopClock() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startGame() {
    Object.assign(game, createGame(mulberry32(Math.floor(Math.random() * 4294967296))));
    screen = SCREEN_PLAY;
    announce('Playing. Restore the vowels before time runs out.');
    renderer.draw(game, screen, best);
    startClock();
  }

  function endGame() {
    screen = SCREEN_OVER;
    stopClock();
    if (game.score > best) {
      best = game.score;
      saveBest(best);
    }
    announce(`Game over. Score ${game.score}. Best ${best}.`);
    renderer.draw(game, screen, best);
  }

  function guess(letter) {
    if (screen !== SCREEN_PLAY) return;
    const result = guessVowel(game, letter);
    announce(game.feedback);
    if (result === 'wrong' && game.over) endGame();
    renderer.draw(game, screen, best);
  }

  renderer.startBtn.addEventListener('click', startGame);
  renderer.againBtn.addEventListener('click', startGame);
  renderer.hintBtn.addEventListener('click', () => {
    if (screen !== SCREEN_PLAY) return;
    revealVowel(game);
    announce(game.feedback);
    renderer.draw(game, screen, best);
  });
  renderer.nextBtn.addEventListener('click', () => {
    nextRound(game);
    if (game.over) endGame();
    else renderer.draw(game, screen, best);
  });
  for (const btn of renderer.vowelButtons) {
    btn.addEventListener('click', () => guess(btn.dataset.vowel));
  }
  document.addEventListener('keydown', (event) => {
    const key = event.key.toUpperCase();
    if (screen === SCREEN_TITLE && (key === ' ' || key === 'ENTER')) {
      event.preventDefault();
      startGame();
      return;
    }
    if (screen === SCREEN_OVER && (key === ' ' || key === 'ENTER')) {
      event.preventDefault();
      startGame();
      return;
    }
    if (screen === SCREEN_PLAY && VOWELS.includes(key)) guess(key);
    if (screen === SCREEN_PLAY && key === 'H') renderer.hintBtn.click();
    if (screen === SCREEN_PLAY && key === 'ENTER') renderer.nextBtn.click();
  });
  // Leaving the tab pauses the clock; coming back resumes it, so no time is
  // lost unseen while the game sits in a hidden tab.
  document.addEventListener('visibilitychange', () => {
    if (screen !== SCREEN_PLAY) return;
    if (document.hidden) {
      stopClock();
      announce('Paused — tab hidden. The clock resumes when you come back.');
    } else {
      startClock();
      announce('Playing.');
    }
  });

  announce('The Vowel Thief. Press Space or click Start the Hunt.');
  renderer.draw(game, screen, best);
}

if (shot) runShot(shot);
else runGame();
