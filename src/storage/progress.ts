import AsyncStorage from '@react-native-async-storage/async-storage';
import { CellMark, Difficulty, GameMode } from '../engine/types';
import { FoxSkinId, ThemeId } from '../theme/themes';

const STORAGE_KEY = 'foxdoku_progress_v4';

export type DailyRecord = {
  timeSec: number;
  mistakes: number;
};

export type LevelRecord = {
  timeSec: number;
  hearts: number;
};

export type SavedGameSession = {
  puzzleId: string;
  mode: GameMode;
  levelNumber?: number;
  dailyDate?: string;
  difficulty: Difficulty;
  seed: number;
  hasMystery: boolean;
  title: string;
  size: number;
  board: CellMark[][];
  revealedMystery: boolean[][];
  hearts: number;
  elapsedSec: number;
  hintsUsed: number;
};

export type PlayerProgress = {
  currentLevel: number;
  totalSolved: number;
  flawlessSolved: number;
  dailyRecords: Record<string, DailyRecord>;
  levelRecords: Record<number, LevelRecord>;
  achievements: string[];
  dailyStreak: number;
  bestStreak: number;
  bestTimes: Partial<Record<Difficulty, number>>;
  savedSession: SavedGameSession | null;
  hints: {
    lantern: number;
    sweep: number;
    reveal: number;
  };
  settings: {
    soundEnabled: boolean;
    voiceEnabled: boolean;
    musicEnabled: boolean;
    hapticsEnabled: boolean;
    autoX: boolean;
    crosshairHighlight: boolean;
    colorBlindMode: boolean;
    themeId: ThemeId;
    foxSkin: FoxSkinId;
    seenTutorial: boolean;
  };
};

export const DEFAULT_PROGRESS: PlayerProgress = {
  currentLevel: 1,
  totalSolved: 0,
  flawlessSolved: 0,
  dailyRecords: {},
  levelRecords: {},
  achievements: [],
  dailyStreak: 0,
  bestStreak: 0,
  bestTimes: {},
  savedSession: null,
  hints: {
    lantern: 5,
    sweep: 3,
    reveal: 3,
  },
  settings: {
    soundEnabled: true,
    voiceEnabled: true,
    musicEnabled: false,
    hapticsEnabled: true,
    autoX: false,
    crosshairHighlight: false,
    colorBlindMode: false,
    themeId: 'autumn',
    foxSkin: 'red',
    seenTutorial: false,
  },
};

export async function loadProgress(): Promise<PlayerProgress> {
  try {
    const raw =
      (await AsyncStorage.getItem(STORAGE_KEY)) ??
      (await AsyncStorage.getItem('foxdoku_progress_v3')) ??
      (await AsyncStorage.getItem('foxdoku_progress_v2'));
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      hints: { ...DEFAULT_PROGRESS.hints, ...(parsed.hints ?? {}) },
      settings: {
        ...DEFAULT_PROGRESS.settings,
        ...(parsed.settings ?? {}),
        autoX: parsed.settings?.autoX ?? false,
      },
      dailyRecords: parsed.dailyRecords ?? {},
      levelRecords: parsed.levelRecords ?? {},
      achievements: parsed.achievements ?? [],
      bestTimes: parsed.bestTimes ?? {},
      savedSession: parsed.savedSession ?? null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export async function saveProgress(progress: PlayerProgress): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Graceful no-op
  }
}

export function computeDailyStreak(
  dailyRecords: Record<string, DailyRecord>,
  todayKey: string
): number {
  const [y, m, d] = todayKey.split('-').map(Number);
  const cursor = new Date(y, (m || 1) - 1, d || 1);
  const format = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

  if (!dailyRecords[format(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (dailyRecords[format(cursor)]) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
