import { getDailyPuzzle, getJourneyPuzzle, getPracticePuzzle } from '../src/engine/levels';
import { countSolutions, findLogicalHint, getAutoXCells } from '../src/engine/solver';
import { CellMark, Difficulty, PuzzleData } from '../src/engine/types';

function assert(cond: boolean, message: string): void {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function verifyPuzzle(puzzle: PuzzleData): void {
  const { size, regions, solution } = puzzle;

  // 1. Verify solution satisfies row, column, region, and no-touch rules
  const usedCols = new Set<number>();
  const usedRegs = new Set<number>();
  for (let r = 0; r < size; r++) {
    const c = solution[r];
    assert(c >= 0 && c < size, `${puzzle.id}: invalid col ${c} at row ${r}`);
    assert(!usedCols.has(c), `${puzzle.id}: duplicate col ${c}`);
    usedCols.add(c);

    const reg = regions[r][c];
    assert(!usedRegs.has(reg), `${puzzle.id}: duplicate region ${reg}`);
    usedRegs.add(reg);

    if (r > 0) {
      assert(
        Math.abs(c - solution[r - 1]) >= 2,
        `${puzzle.id}: touching foxes at rows ${r - 1} and ${r}`
      );
    }
  }

  // 2. Verify exact uniqueness (strictly 1 solution)
  const check = countSolutions(regions, 2);
  assert(
    check.count === 1,
    `${puzzle.id} (${size}x${size}): expected exactly 1 solution, got ${check.count}`
  );

  // 3. Verify logical hint engine returns a valid, accurate action from empty board
  const emptyBoard: CellMark[][] = Array.from({ length: size }, () =>
    Array(size).fill('empty')
  );
  const hint = findLogicalHint(puzzle, emptyBoard);
  assert(hint.targetCells.length > 0, `${puzzle.id}: hint returned no targets`);
  if (hint.type === 'place_fox') {
    const t = hint.targetCells[0];
    assert(
      solution[t.row] === t.col,
      `${puzzle.id}: place_fox hint suggested wrong cell (${t.row},${t.col})`
    );
  } else if (hint.type === 'eliminate_cells') {
    for (const t of hint.targetCells) {
      assert(
        solution[t.row] !== t.col,
        `${puzzle.id}: eliminate_cells hint eliminated true fox (${t.row},${t.col})`
      );
    }
  }

  // 4. Verify Auto-X never eliminates another true fox
  for (let r = 0; r < size; r++) {
    const autoCells = getAutoXCells(size, regions, r, solution[r]);
    for (const cell of autoCells) {
      assert(
        solution[cell.row] !== cell.col,
        `${puzzle.id}: Auto-X from (${r},${solution[r]}) hit another fox at (${cell.row},${cell.col})`
      );
    }
  }
}

const t0 = Date.now();
let checked = 0;

// Test Journey Levels 1..50 (covers 5x5, 6x6, 7x7, 8x8, 9x9, 10x10 and mystery levels!)
for (let lvl = 1; lvl <= 50; lvl++) {
  const p = getJourneyPuzzle(lvl);
  verifyPuzzle(p);
  checked++;
}

// Test 14 consecutive Daily Puzzles
for (let day = 1; day <= 14; day++) {
  const dateStr = `2026-12-${String(day).padStart(2, '0')}`;
  const p = getDailyPuzzle(dateStr);
  verifyPuzzle(p);
  checked++;
}

// Test all 6 Practice difficulties (5 random boards each)
const diffs: Difficulty[] = [
  'easy',
  'medium',
  'hard',
  'expert',
  'master',
  'grandmaster',
];
for (const diff of diffs) {
  for (let k = 1; k <= 5; k++) {
    const p = getPracticePuzzle(diff, 10000 + k * 7919 + diff.length * 131, k % 2 === 0);
    verifyPuzzle(p);
    checked++;
  }
}

const elapsed = Date.now() - t0;
console.log(
  `✅ ALL ${checked} FOXDOKU PUZZLES VERIFIED (5x5 → 10x10): 100% unique solutions, valid hints, valid Auto-X in ${elapsed}ms (${(elapsed / checked).toFixed(1)}ms avg)!`
);
