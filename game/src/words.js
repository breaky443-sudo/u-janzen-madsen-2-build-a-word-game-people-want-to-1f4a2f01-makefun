// The word bank for The Vowel Thief: every entry is a common English word, its
// plain-English clue, and its category. The game never shows the full word until
// the player restores it — only the consonant skeleton and the clue.
export const WORD_BANK = [
  { word: 'COMPUTER', clue: 'A machine that runs programs and browses the web', category: 'Things' },
  { word: 'ELEPHANT', clue: 'The largest land animal, with a long trunk', category: 'Animals' },
  { word: 'BANANA', clue: 'A yellow fruit monkeys love', category: 'Food' },
  { word: 'GUITAR', clue: 'A six-string instrument you strum', category: 'Music' },
  { word: 'PYRAMID', clue: 'A stone tomb with a square base in Egypt', category: 'Places' },
  { word: 'VOLCANO', clue: 'A mountain that erupts with lava', category: 'Nature' },
  { word: 'BICYCLE', clue: 'A two-wheeled ride you pedal', category: 'Things' },
  { word: 'OCTOPUS', clue: 'A sea creature with eight arms', category: 'Animals' },
  { word: 'CHOCOLATE', clue: 'A sweet brown treat made from cocoa', category: 'Food' },
  { word: 'RAINBOW', clue: 'Colours arcing across the sky after rain', category: 'Nature' },
  { word: 'LIBRARY', clue: 'A quiet building full of books to borrow', category: 'Places' },
  { word: 'PENGUIN', clue: 'A flightless bird that waddles on ice', category: 'Animals' },
  { word: 'AIRPLANE', clue: 'It carries passengers through the sky', category: 'Things' },
  { word: 'TORNADO', clue: 'A spinning funnel of wind that touches down', category: 'Nature' },
  { word: 'KEYBOARD', clue: 'You type on it to write on a computer', category: 'Things' },
  { word: 'DOLPHIN', clue: 'A clever sea mammal that clicks and leaps', category: 'Animals' },
  { word: 'SANDWICH', clue: 'Filling tucked between two slices of bread', category: 'Food' },
  { word: 'CASTLE', clue: 'A stone fortress where kings once lived', category: 'Places' },
  { word: 'UMBRELLA', clue: 'It keeps the rain off your head', category: 'Things' },
  { word: 'BUTTERFLY', clue: 'A caterpillar, transformed, with painted wings', category: 'Animals' },
  { word: 'TELESCOPE', clue: 'It brings faraway stars close to your eye', category: 'Things' },
  { word: 'STRAWBERRY', clue: 'A small red fruit with seeds on the outside', category: 'Food' },
  { word: 'MOUNTAIN', clue: 'A very tall peak of rock and snow', category: 'Nature' },
  { word: 'HOSPITAL', clue: 'Doctors and nurses care for the sick here', category: 'Places' },
  { word: 'CROCODILE', clue: 'A armoured river reptile with a huge jaw', category: 'Animals' },
  { word: 'PIANO', clue: 'A grand instrument with black and white keys', category: 'Music' },
  { word: 'FIREWORKS', clue: 'They burst in colours over the night sky', category: 'Things' },
  { word: 'WATERFALL', clue: 'A river plunging over a cliff edge', category: 'Nature' },
  { word: 'ADVENTURE', clue: 'An exciting journey into the unknown', category: 'Ideas' },
  { word: 'TREASURE', clue: 'Buried gold and jewels pirates hunt for', category: 'Ideas' },
  { word: 'LANTERN', clue: 'A little lamp that lights a dark path', category: 'Things' },
  { word: 'SPAGHETTI', clue: 'Long thin pasta, best twirled on a fork', category: 'Food' },
  { word: 'KANGAROO', clue: 'An Australian jumper with a pocket for its joey', category: 'Animals' },
  { word: 'SNOWFLAKE', clue: 'A tiny unique crystal that falls in winter', category: 'Nature' },
  { word: 'BACKPACK', clue: 'A bag you carry on your shoulders to school', category: 'Things' },
  { word: 'MAGICIAN', clue: 'They pull rabbits from hats on stage', category: 'People' },
  { word: 'SUNFLOWER', clue: 'A tall yellow bloom that turns to face the sun', category: 'Nature' },
  { word: 'HELICOPTER', clue: 'It lifts straight up on spinning blades', category: 'Things' },
  { word: 'CHAMELEON', clue: 'A lizard that changes colour to hide', category: 'Animals' },
  { word: 'POPCORN', clue: 'It pops in the pan for movie night', category: 'Food' },
];

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];
export const ROUNDS_PER_GAME = 10;
export const GAME_SECONDS = 90;

/** The consonant skeleton of a word: vowels replaced by blanks, e.g. COMPUTER -> C_MP_T_R. */
export function skeletonOf(word) {
  return [...word].map((ch) => (VOWELS.includes(ch) ? '_' : ch)).join('');
}

/** The vowels of a word, in order — the exact answer the player must type. */
export function vowelsOf(word) {
  return [...word].filter((ch) => VOWELS.includes(ch));
}

/** Shuffle a copy of an array with a seeded random function. */
export function shuffled(array, random) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
