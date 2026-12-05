// The rules of The Vowel Thief, as pure state: no DOM here, so the logic can be
// tested on its own. A round shows one word's consonants and clue; the player
// fills the missing vowels in order, one key or click at a time. A right vowel
// scores, a wrong one costs time; finishing a word banks a streak bonus.
import { GAME_SECONDS, ROUNDS_PER_GAME, shuffled, vowelsOf, VOWELS, WORD_BANK } from './words.js';

export const POINTS_PER_VOWEL = 10;
export const WRONG_PENALTY_SECONDS = 3;
export const STREAK_BONUS_PER_WORD = 25;

/** A fresh game: ten words drawn from the bank, timer full, score zero. */
export function createGame(random) {
  const words = shuffled(WORD_BANK, random).slice(0, ROUNDS_PER_GAME);
  return {
    words,
    round: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    mistakes: 0,
    secondsLeft: GAME_SECONDS,
    filled: [],
    feedback: '',
    feedbackKind: '',
    over: false,
    win: false,
  };
}

export function currentWord(game) {
  return game.words[game.round];
}

export function currentAnswer(game) {
  return vowelsOf(currentWord(game).word);
}

/** The word as the player sees it now: consonants plus filled vowels, blanks left. */
export function displayWord(game) {
  const word = currentWord(game).word;
  const blanks = [...word].map((ch) => (VOWELS.includes(ch) ? '_' : ch));
  let seen = 0;
  for (let i = 0; i < word.length; i += 1) {
    if (blanks[i] === '_') {
      blanks[i] = game.filled[seen] ?? '_';
      seen += 1;
    }
  }
  return blanks.join('');
}

/** Feed one vowel into the current blank. Returns what happened: right, wrong, or done. */
export function guessVowel(game, letter) {
  if (game.over) return 'over';
  const answer = currentAnswer(game);
  const slot = game.filled.length;
  if (slot >= answer.length) return 'done';
  if (letter === answer[slot]) {
    game.filled.push(letter);
    game.score += POINTS_PER_VOWEL;
    game.feedback = `Yes! “${letter}” fits.`;
    game.feedbackKind = 'good';
    if (game.filled.length === answer.length) {
      game.solved += 1;
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      const bonus = game.streak > 1 ? STREAK_BONUS_PER_WORD * (game.streak - 1) : 0;
      game.score += bonus;
      game.feedback = bonus > 0
        ? `Word restored! +${STREAK_BONUS_PER_WORD * (game.streak - 1)} streak bonus.`
        : 'Word restored! The thief is foiled.';
      game.feedbackKind = 'solved';
      return 'solved';
    }
    return 'right';
  }
  game.mistakes += 1;
  game.streak = 0;
  game.secondsLeft = Math.max(0, game.secondsLeft - WRONG_PENALTY_SECONDS);
  game.feedback = `No — “${letter}” does not go there. −${WRONG_PENALTY_SECONDS}s!`;
  game.feedbackKind = 'bad';
  if (game.secondsLeft <= 0) {
    game.over = true;
    game.win = false;
  }
  return 'wrong';
}

/** Move on to the next word after a solve; ends the game after the last one. */
export function nextRound(game) {
  if (game.over) return;
  if (game.round + 1 >= game.words.length) {
    game.over = true;
    game.win = true;
    return;
  }
  game.round += 1;
  game.filled = [];
  game.feedback = '';
  game.feedbackKind = '';
}

export const HINT_COST = 15;

/**
 * Stuck? Reveal the next vowel for 15 points. It fills the blank correctly but
 * breaks the streak — a lifeline, not a free lunch.
 */
export function revealVowel(game) {
  if (game.over) return 'over';
  const answer = currentAnswer(game);
  const slot = game.filled.length;
  if (slot >= answer.length) return 'done';
  game.filled.push(answer[slot]);
  game.score = Math.max(0, game.score - HINT_COST);
  game.streak = 0;
  game.feedback = `Hint: the next vowel is “${answer[slot]}”. −${HINT_COST} points, streak lost.`;
  game.feedbackKind = 'bad';
  if (game.filled.length === answer.length) {
    game.solved += 1;
    game.feedback = `Word restored with a hint! −${HINT_COST} points for the help.`;
    game.feedbackKind = 'solved';
    return 'solved';
  }
  return 'hint';
}

/** One second of the clock. Returns true when time just ran out. */
export function tick(game) {
  if (game.over) return false;
  game.secondsLeft -= 1;
  if (game.secondsLeft <= 0) {
    game.secondsLeft = 0;
    game.over = true;
    game.win = false;
    return true;
  }
  return false;
}

/** The rank title shown on the end screen, by final score. */
export function rankTitle(score) {
  if (score >= 1400) return 'Master Word Detective';
  if (score >= 1100) return 'Senior Vowel Hunter';
  if (score >= 800) return 'Word Detective';
  if (score >= 500) return 'Junior Sleuth';
  return 'Rookie on the Trail';
}
