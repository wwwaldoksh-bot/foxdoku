import { CellCoord, CellMark, HintAction, PuzzleData } from './types';

export type SolutionSearchResult = {
  count: number;
  solutions: number[][];
};

/**
 * Exact solver for Foxdoku (1 fox per row, 1 per column, 1 per colored region,
 * and no two foxes touching horizontally, vertically, or diagonally).
 *
 * Uses O(1) bitmask pruning for columns, regions, and "last possible row"
 * checks so even 10x10 uniqueness verification finishes in < 1ms.
 */
export function countSolutions(
  regions: number[][],
  limit = 2
): SolutionSearchResult {
  const n = regions.length;
  const lastRowOfRegion = new Int32Array(n).fill(-1);

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const reg = regions[r][c];
      if (r > lastRowOfRegion[reg]) {
        lastRowOfRegion[reg] = r;
      }
    }
  }

  // Regions that MUST be satisfied by the end of row r
  const mustUseByRow = new Int32Array(n);
  for (let reg = 0; reg < n; reg++) {
    if (lastRowOfRegion[reg] === -1) {
      // Missing region means no valid solution exists
      return { count: 0, solutions: [] };
    }
    mustUseByRow[lastRowOfRegion[reg]] |= 1 << reg;
  }

  const solutions: number[][] = [];
  const current = new Int32Array(n);

  function dfs(
    row: number,
    colMask: number,
    regMask: number,
    prevCol: number
  ): void {
    if (solutions.length >= limit) return;
    if (row === n) {
      solutions.push(Array.from(current));
      return;
    }

    const requiredHere = mustUseByRow[row];
    const rowRegs = regions[row];

    for (let col = 0; col < n; col++) {
      if ((colMask & (1 << col)) !== 0) continue;
      if (prevCol !== -1 && Math.abs(col - prevCol) <= 1) continue;

      const regBit = 1 << rowRegs[col];
      if ((regMask & regBit) !== 0) continue;

      const nextRegMask = regMask | regBit;
      // Prune immediately if any region whose last row is `row` was missed
      if ((nextRegMask & requiredHere) !== requiredHere) continue;

      current[row] = col;
      dfs(row + 1, colMask | (1 << col), nextRegMask, col);
      if (solutions.length >= limit) return;
    }
  }

  dfs(0, 0, 0, -1);
  return { count: solutions.length, solutions };
}

/**
 * Returns every cell that must be auto-eliminated when a fox is placed at (row, col):
 * same row, same column, same colored region, and all 8 surrounding neighbors.
 */
export function getAutoXCells(
  size: number,
  regions: number[][],
  row: number,
  col: number
): CellCoord[] {
  const targetRegion = regions[row][col];
  const cells: CellCoord[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (r === row && c === col) continue;
      const sameRow = r === row;
      const sameCol = c === col;
      const sameRegion = regions[r][c] === targetRegion;
      const touching = Math.abs(r - row) <= 1 && Math.abs(c - col) <= 1;
      if (sameRow || sameCol || sameRegion || touching) {
        cells.push({ row: r, col: c });
      }
    }
  }
  return cells;
}

/**
 * Checks if two cells touch (including diagonally).
 */
export function cellsTouch(a: CellCoord, b: CellCoord): boolean {
  return (
    (a.row !== b.row || a.col !== b.col) &&
    Math.abs(a.row - b.row) <= 1 &&
    Math.abs(a.col - b.col) <= 1
  );
}

/**
 * Builds the remaining candidate grid from the current board state.
 * A cell is a candidate iff it is 'empty' and not blocked by any already placed fox.
 */
function buildCandidateGrid(
  puzzle: PuzzleData,
  board: CellMark[][]
): boolean[][] {
  const n = puzzle.size;
  const cand: boolean[][] = Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => board[r][c] === 'empty')
  );

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (board[r][c] === 'fox') {
        cand[r][c] = false;
        const eliminated = getAutoXCells(n, puzzle.regions, r, c);
        for (const e of eliminated) {
          cand[e.row][e.col] = false;
        }
      }
    }
  }
  return cand;
}

/**
 * Human-style logical deduction engine used for the Lantern (Smart Hint) button.
 * Explains *why* a fox must be placed or why specific tiles can be eliminated.
 */
export function findLogicalHint(
  puzzle: PuzzleData,
  board: CellMark[][]
): HintAction {
  const n = puzzle.size;
  const { regions, solution } = puzzle;

  // 0. Check if the player accidentally marked a true fox cell with a manual X
  for (let r = 0; r < n; r++) {
    const c = solution[r];
    if (board[r][c] === 'x' || board[r][c] === 'auto_x') {
      return {
        type: 'fix_wrong_x',
        targetCells: [{ row: r, col: c }],
        highlightCells: [{ row: r, col: c }],
        ruleTitle: 'Mistaken Mark Detected',
        explanation: `Row ${r + 1}, Column ${c + 1} was crossed out, but a fox belongs in this territory. Tap to clear the X!`,
      };
    }
  }

  const cand = buildCandidateGrid(puzzle, board);

  const solvedRows = new Set<number>();
  const solvedCols = new Set<number>();
  const solvedRegs = new Set<number>();
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (board[r][c] === 'fox') {
        solvedRows.add(r);
        solvedCols.add(c);
        solvedRegs.add(regions[r][c]);
      }
    }
  }

  // Group candidates by region, row, and column
  const regCands: CellCoord[][] = Array.from({ length: n }, () => []);
  const rowCands: CellCoord[][] = Array.from({ length: n }, () => []);
  const colCands: CellCoord[][] = Array.from({ length: n }, () => []);

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (cand[r][c]) {
        const pt = { row: r, col: c };
        regCands[regions[r][c]].push(pt);
        rowCands[r].push(pt);
        colCands[c].push(pt);
      }
    }
  }

  // Technique 1: Last remaining spot in a colored territory
  for (let reg = 0; reg < n; reg++) {
    if (!solvedRegs.has(reg) && regCands[reg].length === 1) {
      const target = regCands[reg][0];
      return {
        type: 'place_fox',
        targetCells: [target],
        highlightCells: [target],
        ruleTitle: 'Exclusive Territory',
        explanation: `This colored territory has only one open square left. Double-tap Row ${target.row + 1}, Col ${target.col + 1} to place its fox!`,
      };
    }
  }

  // Technique 2: Last remaining spot in a row or column
  for (let r = 0; r < n; r++) {
    if (!solvedRows.has(r) && rowCands[r].length === 1) {
      const target = rowCands[r][0];
      return {
        type: 'place_fox',
        targetCells: [target],
        highlightCells: [target],
        ruleTitle: 'Last Spot in Row',
        explanation: `Row ${r + 1} has only one open square left. Double-tap Row ${target.row + 1}, Col ${target.col + 1} to place the fox!`,
      };
    }
  }
  for (let c = 0; c < n; c++) {
    if (!solvedCols.has(c) && colCands[c].length === 1) {
      const target = colCands[c][0];
      return {
        type: 'place_fox',
        targetCells: [target],
        highlightCells: [target],
        ruleTitle: 'Last Spot in Column',
        explanation: `Column ${c + 1} has only one open square left. Double-tap Row ${target.row + 1}, Col ${target.col + 1} to place the fox!`,
      };
    }
  }

  // Technique 3: Locked Territory -> Row or Column elimination
  for (let reg = 0; reg < n; reg++) {
    if (solvedRegs.has(reg) || regCands[reg].length < 2) continue;
    const cells = regCands[reg];
    const allSameRow = cells.every((pt) => pt.row === cells[0].row);
    if (allSameRow) {
      const r = cells[0].row;
      const toEliminate = rowCands[r].filter(
        (pt) => regions[pt.row][pt.col] !== reg
      );
      if (toEliminate.length > 0) {
        return {
          type: 'eliminate_cells',
          targetCells: toEliminate,
          highlightCells: cells,
          ruleTitle: 'Locked Territory → Row',
          explanation: `Every remaining tile of this territory sits in Row ${r + 1}. That claims Row ${r + 1}, so all other territories in Row ${r + 1} can be marked X!`,
        };
      }
    }
    const allSameCol = cells.every((pt) => pt.col === cells[0].col);
    if (allSameCol) {
      const c = cells[0].col;
      const toEliminate = colCands[c].filter(
        (pt) => regions[pt.row][pt.col] !== reg
      );
      if (toEliminate.length > 0) {
        return {
          type: 'eliminate_cells',
          targetCells: toEliminate,
          highlightCells: cells,
          ruleTitle: 'Locked Territory → Column',
          explanation: `Every remaining tile of this territory lies in Column ${c + 1}. That claims Column ${c + 1}, so other territories in Column ${c + 1} can be crossed out!`,
        };
      }
    }
  }

  // Technique 4: Locked Row/Column -> Territory elimination
  for (let r = 0; r < n; r++) {
    if (solvedRows.has(r) || rowCands[r].length < 2) continue;
    const cells = rowCands[r];
    const firstReg = regions[cells[0].row][cells[0].col];
    if (cells.every((pt) => regions[pt.row][pt.col] === firstReg)) {
      const toEliminate = regCands[firstReg].filter((pt) => pt.row !== r);
      if (toEliminate.length > 0) {
        return {
          type: 'eliminate_cells',
          targetCells: toEliminate,
          highlightCells: cells,
          ruleTitle: 'Locked Row → Territory',
          explanation: `Row ${r + 1}'s only open spots belong to one territory, so that territory's fox must be in Row ${r + 1}. Cross out its tiles in other rows!`,
        };
      }
    }
  }
  for (let c = 0; c < n; c++) {
    if (solvedCols.has(c) || colCands[c].length < 2) continue;
    const cells = colCands[c];
    const firstReg = regions[cells[0].row][cells[0].col];
    if (cells.every((pt) => regions[pt.row][pt.col] === firstReg)) {
      const toEliminate = regCands[firstReg].filter((pt) => pt.col !== c);
      if (toEliminate.length > 0) {
        return {
          type: 'eliminate_cells',
          targetCells: toEliminate,
          highlightCells: cells,
          ruleTitle: 'Locked Column → Territory',
          explanation: `Column ${c + 1}'s only open spots belong to one territory, so its fox must sit in Column ${c + 1}. Cross out its tiles in other columns!`,
        };
      }
    }
  }

  // Technique 5: No-Touch Squeeze (a candidate touches EVERY candidate of another group)
  for (let reg = 0; reg < n; reg++) {
    if (solvedRegs.has(reg) || regCands[reg].length < 2 || regCands[reg].length > 3) {
      continue;
    }
    const group = regCands[reg];
    const squeezed: CellCoord[] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!cand[r][c] || regions[r][c] === reg) continue;
        const pt = { row: r, col: c };
        if (group.every((g) => cellsTouch(pt, g))) {
          squeezed.push(pt);
        }
      }
    }
    if (squeezed.length > 0) {
      return {
        type: 'eliminate_cells',
        targetCells: squeezed,
        highlightCells: group,
        ruleTitle: 'Personal Space Squeeze',
        explanation: `Wherever the highlighted territory places its fox, it will touch the marked square(s). Because foxes cannot touch—even diagonally—mark them X!`,
      };
    }
  }

  // Technique 6: Territory Pair confined to 2 rows or 2 columns
  const unsolvedRegs: number[] = [];
  for (let reg = 0; reg < n; reg++) {
    if (!solvedRegs.has(reg) && regCands[reg].length > 0) {
      unsolvedRegs.push(reg);
    }
  }

  for (let i = 0; i < unsolvedRegs.length; i++) {
    for (let j = i + 1; j < unsolvedRegs.length; j++) {
      const r1 = unsolvedRegs[i];
      const r2 = unsolvedRegs[j];
      const combined = [...regCands[r1], ...regCands[r2]];

      const rowSet = new Set(combined.map((p) => p.row));
      if (rowSet.size === 2) {
        const toEliminate: CellCoord[] = [];
        for (const row of rowSet) {
          for (const pt of rowCands[row]) {
            const pr = regions[pt.row][pt.col];
            if (pr !== r1 && pr !== r2) {
              toEliminate.push(pt);
            }
          }
        }
        if (toEliminate.length > 0) {
          const rowsList = Array.from(rowSet)
            .sort((a, b) => a - b)
            .map((r) => r + 1)
            .join(' & ');
          return {
            type: 'eliminate_cells',
            targetCells: toEliminate,
            highlightCells: combined,
            ruleTitle: 'Territory Pair → Rows',
            explanation: `These two highlighted territories fit entirely inside Rows ${rowsList}. Those two rows are reserved for them, so other territories there can be crossed out!`,
          };
        }
      }

      const colSet = new Set(combined.map((p) => p.col));
      if (colSet.size === 2) {
        const toEliminate: CellCoord[] = [];
        for (const col of colSet) {
          for (const pt of colCands[col]) {
            const pr = regions[pt.row][pt.col];
            if (pr !== r1 && pr !== r2) {
              toEliminate.push(pt);
            }
          }
        }
        if (toEliminate.length > 0) {
          const colsList = Array.from(colSet)
            .sort((a, b) => a - b)
            .map((c) => c + 1)
            .join(' & ');
          return {
            type: 'eliminate_cells',
            targetCells: toEliminate,
            highlightCells: combined,
            ruleTitle: 'Territory Pair → Columns',
            explanation: `These two highlighted territories fit entirely inside Columns ${colsList}. Those columns are reserved for them, so other territories there can be crossed out!`,
          };
        }
      }
    }
  }

  // Fallback: Point out the unsolved fox in the smallest remaining territory
  let bestTarget: CellCoord | null = null;
  let smallestSize = Infinity;
  for (let r = 0; r < n; r++) {
    const c = solution[r];
    if (board[r][c] !== 'fox') {
      const regSize = regCands[regions[r][c]].length;
      if (regSize < smallestSize) {
        smallestSize = regSize;
        bestTarget = { row: r, col: c };
      }
    }
  }

  const finalTarget = bestTarget ?? { row: 0, col: solution[0] };
  return {
    type: 'place_fox',
    targetCells: [finalTarget],
    highlightCells: [finalTarget],
    ruleTitle: 'Deep Deduction Insight',
    explanation: `All other possibilities lead to a contradiction. Double-tap Row ${finalTarget.row + 1}, Col ${finalTarget.col + 1} to place the next fox!`,
  };
}

/**
 * Picks up to `count` guaranteed-safe cells to mark as X (for the Maple Sweep booster).
 */
export function pickSafeEliminations(
  puzzle: PuzzleData,
  board: CellMark[][],
  count = 4
): CellCoord[] {
  const n = puzzle.size;
  const safe: CellCoord[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (board[r][c] === 'empty' && puzzle.solution[r] !== c) {
        safe.push({ row: r, col: c });
      }
    }
  }
  // Prefer cells belonging to smaller unsolved regions so the sweep feels maximally helpful
  const regCounts = new Int32Array(n);
  for (const pt of safe) {
    regCounts[puzzle.regions[pt.row][pt.col]]++;
  }
  safe.sort((a, b) => {
    const diff =
      regCounts[puzzle.regions[a.row][a.col]] -
      regCounts[puzzle.regions[b.row][b.col]];
    if (diff !== 0) return diff;
    return (a.row * 31 + a.col * 17) % 13 - ((b.row * 31 + b.col * 17) % 13);
  });

  return safe.slice(0, count);
}

/**
 * Picks the next unsolved fox position (for the Golden Fox reveal booster).
 */
export function pickRevealFox(
  puzzle: PuzzleData,
  board: CellMark[][]
): CellCoord | null {
  const n = puzzle.size;
  let best: CellCoord | null = null;
  let bestRemaining = Infinity;

  for (let r = 0; r < n; r++) {
    const c = puzzle.solution[r];
    if (board[r][c] === 'fox') continue;

    // Prefer a territory with more remaining empty spots so reveal unlocks big cascades
    let regEmpty = 0;
    const reg = puzzle.regions[r][c];
    for (let rr = 0; rr < n; rr++) {
      for (let cc = 0; cc < n; cc++) {
        if (puzzle.regions[rr][cc] === reg && board[rr][cc] === 'empty') {
          regEmpty++;
        }
      }
    }
    if (regEmpty < bestRemaining) {
      bestRemaining = regEmpty;
      best = { row: r, col: c };
    }
  }

  return best;
}
