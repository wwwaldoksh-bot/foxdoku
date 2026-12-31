export type SplashQuote = {
  text: string;
  author: string;
};

// 40 timeless, high-value quotes focused on wisdom, clarity, focus, patience, mastery, and curiosity
// 100% distinct from any reference quotes — rotates without immediate repeats!
export const FOXDOKU_QUOTES: readonly SplashQuote[] = [
  {
    text: '“Simplicity is the ultimate sophistication.”',
    author: '— Leonardo da Vinci',
  },
  {
    text: '“Nothing in life is to be feared, it is only to be understood.”',
    author: '— Marie Curie',
  },
  {
    text: '“You have power over your mind—not outside events. Realize this, and you will find strength.”',
    author: '— Marcus Aurelius',
  },
  {
    text: '“The quieter you become, the more you are able to hear.”',
    author: '— Rumi',
  },
  {
    text: '“We are what we repeatedly do. Excellence, then, is not an act, but a habit.”',
    author: '— Will Durant',
  },
  {
    text: '“It is not that I am so smart; it is just that I stay with problems longer.”',
    author: '— Albert Einstein',
  },
  {
    text: '“A river cuts through rock not because of its power, but because of its persistence.”',
    author: '— James N. Watkins',
  },
  {
    text: '“Luck is what happens when preparation meets opportunity.”',
    author: '— Seneca',
  },
  {
    text: '“The journey of a thousand miles begins with a single step.”',
    author: '— Lao Tzu',
  },
  {
    text: '“Somewhere, something incredible is waiting to be known.”',
    author: '— Carl Sagan',
  },
  {
    text: '“In the middle of difficulty lies opportunity.”',
    author: '— Albert Einstein',
  },
  {
    text: '“Patience is bitter, but its fruit is sweet.”',
    author: '— Aristotle',
  },
  {
    text: '“The mind is not a vessel to be filled, but a fire to be kindled.”',
    author: '— Plutarch',
  },
  {
    text: '“It always seems impossible until it is done.”',
    author: '— Nelson Mandela',
  },
  {
    text: '“Small deeds done are better than great deeds planned.”',
    author: '— Peter Marshall',
  },
  {
    text: '“Knowing yourself is the beginning of all wisdom.”',
    author: '— Aristotle',
  },
  {
    text: '“Calmness is the cradle of power.”',
    author: '— Josiah Gilbert Holland',
  },
  {
    text: '“Clarity comes from engagement, not thought alone.”',
    author: '— Marie Forleo',
  },
  {
    text: '“Every master was once a beginner who refused to quit.”',
    author: '— Robin Sharma',
  },
  {
    text: '“Between stimulus and response there is a space. In that space is our power to choose.”',
    author: '— Viktor E. Frankl',
  },
  {
    text: '“The width of life is more important than the length of life.”',
    author: '— Ibn Sina (Avicenna)',
  },
  {
    text: '“Knowledge is the treasure of a wise person; patience is its key.”',
    author: '— Classical Proverb',
  },
  {
    text: '“Do not hurry; do not rest.”',
    author: '— Johann Wolfgang von Goethe',
  },
  {
    text: '“Order and simplification are the first steps toward the mastery of a subject.”',
    author: '— Thomas Mann',
  },
  {
    text: '“Imagination is the discovering faculty, pre-eminently. It is that which penetrates into the unseen worlds around us.”',
    author: '— Ada Lovelace',
  },
  {
    text: '“Great things are done by a series of small things brought together.”',
    author: '— Vincent van Gogh',
  },
  {
    text: '“It does not matter how slowly you go as long as you do not stop.”',
    author: '— Confucius',
  },
  {
    text: '“Empty your mind, be formless, shapeless—like water.”',
    author: '— Bruce Lee',
  },
  {
    text: '“Discipline is choosing between what you want now and what you want most.”',
    author: '— Abraham Lincoln',
  },
  {
    text: '“Well begun is half done.”',
    author: '— Aristotle',
  },
  {
    text: '“Logic will get you from A to Z; imagination will get you everywhere.”',
    author: '— Albert Einstein',
  },
  {
    text: '“The secret of getting ahead is getting started.”',
    author: '— Mark Twain',
  },
  {
    text: '“Difficult roads often lead to beautiful destinations.”',
    author: '— Zig Ziglar',
  },
  {
    text: '“Still waters run deep.”',
    author: '— Latin Proverb',
  },
  {
    text: '“Focus is a matter of deciding what things you are not going to do.”',
    author: '— John Carmack',
  },
  {
    text: '“We may encounter many defeats, but we must not be defeated.”',
    author: '— Maya Angelou',
  },
  {
    text: '“He who conquers himself is the mightiest warrior.”',
    author: '— Confucius',
  },
  {
    text: '“Peace comes from within. Do not seek it without.”',
    author: '— Siddhartha Gautama',
  },
  {
    text: '“Curiosity is the wick in the candle of learning.”',
    author: '— William Arthur Ward',
  },
  {
    text: '“Step by step, the longest path becomes a quiet victory.”',
    author: '— Foxdoku Wisdom',
  },
];

export const CHALLENGE_LINES: readonly string[] = [
  'A sharp mind turns every puzzle into art.',
  'Pure logic ahead—trust your deduction!',
  'Stay calm, eliminate the noise, find every fox.',
  'Only careful thinkers conquer this territory.',
  'Breathe deep—every clue is already on the board.',
  'Precision beats speed. Ready to outsmart the grid?',
];

export const PERFECT_FINISH_LINES: readonly string[] = [
  'Flawless! Pure logical mastery.',
  'Untouched perfection—brilliant mind!',
  'Zero mistakes. Truly masterful deduction!',
  'Crystal-clear logic from first move to last.',
];

export const GOOD_FINISH_LINES: readonly string[] = [
  'So close to perfect. Nicely done!',
  'Sharp recovery—great finish!',
  'Clever deduction all the way through!',
  'Well reasoned and cleanly solved!',
];

let lastQuoteIdx = -1;

export function pickNextSplashQuote(): SplashQuote {
  let idx = Math.floor(Math.random() * FOXDOKU_QUOTES.length);
  if (idx === lastQuoteIdx && FOXDOKU_QUOTES.length > 1) {
    idx = (idx + 1 + Math.floor(Math.random() * (FOXDOKU_QUOTES.length - 1))) % FOXDOKU_QUOTES.length;
  }
  lastQuoteIdx = idx;
  return FOXDOKU_QUOTES[idx];
}

export function pickFromSeed(list: readonly string[], seed: number): string {
  return list[Math.abs(seed) % list.length];
}
