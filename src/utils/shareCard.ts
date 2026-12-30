import { PuzzleData } from '../engine/types';
import { formatDuration } from '../storage/progress';

const REGION_EMOJIS = ['🟩', '🟨', '🟥', '🟦', '🟪', '🟧', '🩵', '🟫', '🩷', '⬜'];

/**
 * Generates a spoiler-free Wordle / NYT-style emoji share card
 * showing the territory map pattern, completion time, hearts, and streak.
 */
export function buildShareText(params: {
  puzzle: PuzzleData;
  elapsedSec: number;
  heartsRemaining: number;
  dailyStreak: number;
  hintsUsed: number;
}): string {
  const { puzzle, elapsedSec, heartsRemaining, dailyStreak, hintsUsed } = params;
  const heartsBar =
    '❤️'.repeat(Math.max(0, heartsRemaining)) +
    '🤍'.repeat(Math.max(0, 3 - heartsRemaining));

  const gridLines = puzzle.regions
    .map((row) =>
      row.map((reg) => REGION_EMOJIS[reg % REGION_EMOJIS.length]).join('')
    )
    .join('\n');

  const metaParts = [
    `⏱ ${formatDuration(elapsedSec)}`,
    heartsBar,
    hintsUsed === 0 ? '🧠 No Hints' : `💡 ${hintsUsed} ${hintsUsed === 1 ? 'Hint' : 'Hints'}`,
  ];
  if (puzzle.mode === 'daily' && dailyStreak > 0) {
    metaParts.push(`🔥 ${dailyStreak}d`);
  }

  return [
    `🦊 Foxdoku • ${puzzle.title} (${puzzle.size}×${puzzle.size})`,
    metaParts.join('  '),
    '',
    gridLines,
    '',
    'Pure Territory Logic — Zero Guessing!',
  ].join('\n');
}
