import { generatePuzzle } from './generator';
import { hashString } from './prng';
import { Difficulty, DIFFICULTY_META, PuzzleData } from './types';

export type LevelSpec = {
  levelNumber: number;
  size: number;
  difficulty: Difficulty;
  hasMystery: boolean;
  subtitle: string;
};

/**
 * Progressive journey curve matching Meowdoku's ramp from accessible 5x5 grids
 * up to 10x10 Grandmaster grids, with periodic Mystery '?' levels.
 */
export function getLevelSpec(levelNumber: number): LevelSpec {
  const n = Math.max(1, Math.floor(levelNumber));

  if (n <= 3) {
    return {
      levelNumber: n,
      size: 5,
      difficulty: 'easy',
      hasMystery: false,
      subtitle: n === 1 ? 'First Territory • 5×5' : 'Novice • 5×5',
    };
  }
  if (n <= 7) {
    const hasMystery = n === 6;
    return {
      levelNumber: n,
      size: 6,
      difficulty: 'medium',
      hasMystery,
      subtitle: hasMystery ? 'Mystery Fog • 6×6' : 'Wanderer • 6×6',
    };
  }
  if (n <= 14) {
    const hasMystery = n % 5 === 0;
    return {
      levelNumber: n,
      size: 7,
      difficulty: 'hard',
      hasMystery,
      subtitle: hasMystery ? 'Mystery Fog • 7×7' : 'Tracker • 7×7',
    };
  }
  if (n <= 24) {
    const hasMystery = n % 5 === 0;
    return {
      levelNumber: n,
      size: 8,
      difficulty: 'expert',
      hasMystery,
      subtitle: hasMystery ? 'Mystery Fog • 8×8' : 'Kitsune • 8×8',
    };
  }
  if (n <= 39) {
    const hasMystery = n % 5 === 0;
    return {
      levelNumber: n,
      size: 9,
      difficulty: 'master',
      hasMystery,
      subtitle: hasMystery ? 'Mystery Fog • 9×9' : 'Shogun • 9×9',
    };
  }

  // Levels 40+: endless curated rhythm across 8x8, 9x9, and 10x10
  const cycle = n % 6;
  const hasMystery = n % 5 === 0;
  if (cycle === 0) {
    return {
      levelNumber: n,
      size: 10,
      difficulty: 'grandmaster',
      hasMystery,
      subtitle: hasMystery ? 'Mystery Grandmaster • 10×10' : 'Zen Master • 10×10',
    };
  }
  if (cycle === 2 || cycle === 4) {
    return {
      levelNumber: n,
      size: 9,
      difficulty: 'master',
      hasMystery,
      subtitle: hasMystery ? 'Mystery Shogun • 9×9' : 'Shogun • 9×9',
    };
  }
  return {
    levelNumber: n,
    size: 8,
    difficulty: 'expert',
    hasMystery,
    subtitle: hasMystery ? 'Mystery Kitsune • 8×8' : 'Kitsune • 8×8',
  };
}

export function getJourneyPuzzle(levelNumber: number): PuzzleData {
  const spec = getLevelSpec(levelNumber);
  const seed = hashString(`foxdoku-journey-v1-level-${spec.levelNumber}`);
  return generatePuzzle({
    id: `journey-${spec.levelNumber}`,
    seed,
    size: spec.size,
    difficulty: spec.difficulty,
    mode: 'journey',
    levelNumber: spec.levelNumber,
    title: `Level ${spec.levelNumber}`,
    subtitle: spec.subtitle,
    hasMystery: spec.hasMystery,
  });
}

export function formatDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyPuzzle(dateStr: string = formatDateKey()): PuzzleData {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const dow = dt.getDay(); // 0=Sun .. 6=Sat

  let size = 7;
  let difficulty: Difficulty = 'hard';
  if (dow === 0) {
    size = 9;
    difficulty = 'master';
  } else if (dow === 5 || dow === 6) {
    size = 8;
    difficulty = 'expert';
  } else if (dow === 1) {
    size = 6;
    difficulty = 'medium';
  }

  const hasMystery = dow === 3 || dow === 0;
  const seed = hashString(`foxdoku-daily-v1-${dateStr}`);
  const prettyDate = dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return generatePuzzle({
    id: `daily-${dateStr}`,
    seed,
    size,
    difficulty,
    mode: 'daily',
    dailyDate: dateStr,
    title: `Daily • ${prettyDate}`,
    subtitle: hasMystery
      ? `Mystery Daily • ${size}×${size}`
      : `${DIFFICULTY_META[difficulty].label} • ${size}×${size}`,
    hasMystery,
  });
}

export function getPracticePuzzle(
  difficulty: Difficulty,
  roundSeed: number,
  hasMystery = false
): PuzzleData {
  const meta = DIFFICULTY_META[difficulty];
  return generatePuzzle({
    id: `practice-${difficulty}-${roundSeed}`,
    seed: roundSeed,
    size: meta.size,
    difficulty,
    mode: 'practice',
    title: `${meta.label} Zen`,
    subtitle: hasMystery
      ? `Mystery Fog • ${meta.size}×${meta.size}`
      : `${meta.size}×${meta.size} Territory`,
    hasMystery,
  });
}
