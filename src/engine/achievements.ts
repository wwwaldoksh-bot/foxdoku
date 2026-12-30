import { PuzzleData } from '../engine/types';
import { PlayerProgress } from '../storage/progress';

export type AchievementDef = {
  id: string;
  title: string;
  description: string;
  emoji: string;
};

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: 'first_fox',
    title: 'First Territory',
    description: 'Solve your very first Foxdoku puzzle',
    emoji: '🦊',
  },
  {
    id: 'speed_fox',
    title: 'Swift Kitsune',
    description: 'Complete any puzzle in under 25 seconds',
    emoji: '⚡',
  },
  {
    id: 'flawless_1',
    title: 'Pure Logic',
    description: 'Clear a board with all 3 hearts intact',
    emoji: '💎',
  },
  {
    id: 'flawless_5',
    title: 'Untouchable',
    description: 'Clear 5 puzzles without losing a heart',
    emoji: '👑',
  },
  {
    id: 'solo_mind',
    title: 'Solo Mind',
    description: 'Solve a 6×6 or larger board using zero hints',
    emoji: '🧠',
  },
  {
    id: 'fog_walker',
    title: 'Fog Walker',
    description: 'Complete a Mystery (?) Fog puzzle',
    emoji: '🌫️',
  },
  {
    id: 'daily_first',
    title: 'Daily Ritual',
    description: 'Solve your first Daily Sanctuary puzzle',
    emoji: '📅',
  },
  {
    id: 'streak_3',
    title: 'Autumn Flame',
    description: 'Build a 3-day Daily Puzzle streak',
    emoji: '🔥',
  },
  {
    id: 'grid_8',
    title: 'Kitsune Adept',
    description: 'Conquer an 8×8 territory board',
    emoji: '🍁',
  },
  {
    id: 'grid_10',
    title: 'Zen Grandmaster',
    description: 'Conquer a massive 10×10 board',
    emoji: '🏯',
  },
  {
    id: 'collector_10',
    title: 'Territory Master',
    description: 'Solve 10 total puzzles across any mode',
    emoji: '🏆',
  },
  {
    id: 'night_owl',
    title: 'Starlit Thinker',
    description: 'Clear a puzzle in Starlit Night Dark Mode',
    emoji: '🌙',
  },
];

export function evaluateNewAchievements(params: {
  nextProgress: PlayerProgress;
  puzzle: PuzzleData;
  elapsedSec: number;
  heartsRemaining: number;
  hintsUsed: number;
}): AchievementDef[] {
  const { nextProgress, puzzle, elapsedSec, heartsRemaining, hintsUsed } = params;
  const owned = new Set(nextProgress.achievements);
  const newlyUnlocked: AchievementDef[] = [];

  const hasMystery = puzzle.mysteryMask.some((r) => r.some(Boolean));

  const checks: Record<string, boolean> = {
    first_fox: nextProgress.totalSolved >= 1,
    speed_fox: elapsedSec <= 25,
    flawless_1: heartsRemaining === 3,
    flawless_5: nextProgress.flawlessSolved >= 5,
    solo_mind: puzzle.size >= 6 && hintsUsed === 0,
    fog_walker: hasMystery,
    daily_first: puzzle.mode === 'daily',
    streak_3: nextProgress.dailyStreak >= 3,
    grid_8: puzzle.size >= 8,
    grid_10: puzzle.size >= 10,
    collector_10: nextProgress.totalSolved >= 10,
    night_owl: nextProgress.settings.themeId === 'night',
  };

  for (const def of ACHIEVEMENTS) {
    if (!owned.has(def.id) && checks[def.id]) {
      newlyUnlocked.push(def);
    }
  }
  return newlyUnlocked;
}
