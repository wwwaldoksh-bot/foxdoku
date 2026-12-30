export type CellCoord = {
  row: number;
  col: number;
};

export type CellMark = 'empty' | 'x' | 'auto_x' | 'fox';

export type Difficulty =
  | 'easy'
  | 'medium'
  | 'hard'
  | 'expert'
  | 'master'
  | 'grandmaster';

export type GameMode = 'journey' | 'daily' | 'practice';

export type PuzzleData = {
  id: string;
  seed: number;
  size: number;
  regions: number[][];
  /** solution[row] = col where the fox belongs in that row */
  solution: number[];
  /** true if the cell starts hidden under a '?' mystery veil */
  mysteryMask: boolean[][];
  difficulty: Difficulty;
  mode: GameMode;
  levelNumber?: number;
  dailyDate?: string;
  title: string;
  subtitle: string;
};

export type HintAction = {
  type: 'place_fox' | 'eliminate_cells' | 'fix_wrong_x';
  targetCells: CellCoord[];
  highlightCells: CellCoord[];
  ruleTitle: string;
  explanation: string;
};

export type BoardSnapshot = {
  board: CellMark[][];
  revealedMystery: boolean[][];
};

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; size: number; color: string; description: string }
> = {
  easy: {
    label: 'Novice',
    size: 5,
    color: '#6B9E78',
    description: '5×5 • Gentle warm-up',
  },
  medium: {
    label: 'Wanderer',
    size: 6,
    color: '#C7923E',
    description: '6×6 • Classic deduction',
  },
  hard: {
    label: 'Tracker',
    size: 7,
    color: '#D46A3C',
    description: '7×7 • Deeper constraints',
  },
  expert: {
    label: 'Kitsune',
    size: 8,
    color: '#B84A39',
    description: '8×8 • Sharp logic required',
  },
  master: {
    label: 'Shogun',
    size: 9,
    color: '#7E5A9B',
    description: '9×9 • Advanced territories',
  },
  grandmaster: {
    label: 'Zen Master',
    size: 10,
    color: '#3D5A80',
    description: '10×10 • Ultimate brain test',
  },
};
