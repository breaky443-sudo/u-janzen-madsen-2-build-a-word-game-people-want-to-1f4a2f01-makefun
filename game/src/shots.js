// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game with a fixed seed, so the frame is what a
// short game really looks like and the same seed always gives the same frame.
import { guessVowel, nextRound } from './vowelGame.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Set `game` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  // Play scene: solve the first word perfectly and start the second, mid-word.
  const first = game.words[0];
  const answer = [...first.word].filter((c) => ['A', 'E', 'I', 'O', 'U'].includes(c));
  for (const letter of answer) guessVowel(game, letter);
  nextRound(game);
  if (name === 'play') {
    const second = [...game.words[1].word].filter((c) => ['A', 'E', 'I', 'O', 'U'].includes(c));
    guessVowel(game, second[0]);
    return { screen: SCREEN_PLAY, best: 120 };
  }
  // End scene: solve every word with the correct vowels, one after another.
  for (let round = 1; round < game.words.length; round += 1) {
    const word = game.words[round];
    const vowels = [...word.word].filter((c) => ['A', 'E', 'I', 'O', 'U'].includes(c));
    for (const letter of vowels) guessVowel(game, letter);
    nextRound(game);
  }
  return { screen: SCREEN_OVER, best: game.score };
}
