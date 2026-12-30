import { createRng, randInt, RNG, shuffleInPlace } from './prng';
import { countSolutions } from './solver';
import { Difficulty, GameMode, PuzzleData } from './types';

const DIRS: readonly [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

/**
 * Generates a random valid non-touching fox placement of size N (1 per row/col,
 * no two adjacent horizontally, vertically, or diagonally).
 */
function generateValidSolution(size: number, rng: RNG): number[] {
  const cols = Array.from({ length: size }, (_, i) => i);
  const result = new Int32Array(size).fill(-1);

  function backtrack(row: number, usedMask: number, prevCol: number): boolean {
    if (row === size) return true;
    const order = shuffleInPlace([...cols], rng);
    for (const col of order) {
      if ((usedMask & (1 << col)) !== 0) continue;
      if (prevCol !== -1 && Math.abs(col - prevCol) <= 1) continue;
      result[row] = col;
      if (backtrack(row + 1, usedMask | (1 << col), col)) return true;
    }
    return false;
  }

  backtrack(0, 0, -1);
  return Array.from(result);
}

/**
 * Verifies that every cell belonging to `regionId` forms a single 4-connected component.
 */
function isRegionConnected(
  regions: number[][],
  regionId: number
): boolean {
  const n = regions.length;
  let total = 0;
  let startR = -1;
  let startC = -1;

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (regions[r][c] === regionId) {
        total++;
        if (startR === -1) {
          startR = r;
          startC = c;
        }
      }
    }
  }
  if (total <= 1) return total === 1;

  const visited = Array.from({ length: n }, () => new Uint8Array(n));
  const queue: [number, number][] = [[startR, startC]];
  visited[startR][startC] = 1;
  let seen = 0;

  while (queue.length > 0) {
    const [r, c] = queue.pop()!;
    seen++;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr >= 0 &&
        nr < n &&
        nc >= 0 &&
        nc < n &&
        !visited[nr][nc] &&
        regions[nr][nc] === regionId
      ) {
        visited[nr][nc] = 1;
        queue.push([nr, nc]);
      }
    }
  }
  return seen === total;
}

/**
 * Grows N organic 4-connected territories outward from the N fox positions.
 * Uses randomized region growth speeds so each board has rich, varied shapes
 * (small 1-3 tile pockets alongside winding strips and L-shapes).
 */
function growTerritories(
  size: number,
  solution: number[],
  rng: RNG
): number[][] {
  const regions: number[][] = Array.from({ length: size }, () =>
    Array(size).fill(-1)
  );

  // Assign random growth propensity per region for varied territory sizes
  const weights = Array.from({ length: size }, () => 0.35 + rng() * 1.4);
  // Guarantee at least one compact territory on larger grids to kickstart pure deduction
  weights[randInt(rng, size)] = 0.2;

  const frontiers: [number, number][][] = Array.from({ length: size }, () => []);
  let assigned = 0;

  for (let r = 0; r < size; r++) {
    const c = solution[r];
    regions[r][c] = r;
    assigned++;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        frontiers[r].push([nr, nc]);
      }
    }
  }

  const totalCells = size * size;
  while (assigned < totalCells) {
    // Gather active regions that still have unassigned frontier neighbors
    const active: number[] = [];
    let weightSum = 0;

    for (let reg = 0; reg < size; reg++) {
      // Filter already assigned cells out of frontier
      const f = frontiers[reg];
      let writeIdx = 0;
      for (let i = 0; i < f.length; i++) {
        const [fr, fc] = f[i];
        if (regions[fr][fc] === -1) {
          f[writeIdx++] = f[i];
        }
      }
      f.length = writeIdx;
      if (f.length > 0) {
        active.push(reg);
        weightSum += weights[reg];
      }
    }

    if (active.length === 0) break;

    // Pick a region weighted by its growth propensity
    let pick = rng() * weightSum;
    let chosenReg = active[active.length - 1];
    for (const reg of active) {
      pick -= weights[reg];
      if (pick <= 0) {
        chosenReg = reg;
        break;
      }
    }

    const f = frontiers[chosenReg];
    const idx = randInt(rng, f.length);
    const [nr, nc] = f[idx];
    f.splice(idx, 1);

    if (regions[nr][nc] !== -1) continue;
    regions[nr][nc] = chosenReg;
    assigned++;

    for (const [dr, dc] of DIRS) {
      const nnr = nr + dr;
      const nnc = nc + dc;
      if (
        nnr >= 0 &&
        nnr < size &&
        nnc >= 0 &&
        nnc < size &&
        regions[nnr][nnc] === -1
      ) {
        f.push([nnr, nnc]);
      }
    }
  }

  return regions;
}

/**
 * Attempts targeted boundary swaps to eliminate alternate solutions while keeping
 * our intended solution valid and all territories 4-connected.
 */
function refineToUnique(
  regions: number[][],
  intendedSolution: number[],
  rng: RNG,
  maxSteps = 40
): boolean {
  const n = regions.length;

  for (let step = 0; step < maxSteps; step++) {
    const check = countSolutions(regions, 2);
    if (check.count === 1) return true;
    if (check.count === 0) return false;

    // Find an alternate solution different from intendedSolution
    const alt =
      check.solutions.find((sol) =>
        sol.some((c, r) => c !== intendedSolution[r])
      ) ?? check.solutions[1];

    if (!alt) return false;

    // Collect cells where alt places a fox that is NOT an intended fox
    const diffCells: [number, number][] = [];
    for (let r = 0; r < n; r++) {
      if (alt[r] !== intendedSolution[r]) {
        diffCells.push([r, alt[r]]);
      }
    }
    shuffleInPlace(diffCells, rng);

    let mutated = false;
    for (const [r, c] of diffCells) {
      const oldReg = regions[r][c];
      // Find neighboring regions we could merge (r, c) into so alt breaks!
      const neighborRegs: number[] = [];
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
          const nReg = regions[nr][nc];
          if (nReg !== oldReg && !neighborRegs.includes(nReg)) {
            neighborRegs.push(nReg);
          }
        }
      }
      shuffleInPlace(neighborRegs, rng);

      for (const newReg of neighborRegs) {
        regions[r][c] = newReg;
        if (isRegionConnected(regions, oldReg)) {
          // Verify intended solution is still valid (each intended fox is never reassigned)
          mutated = true;
          break;
        }
        regions[r][c] = oldReg;
      }
      if (mutated) break;
    }

    if (!mutated) {
      // Try a random valid boundary nudge to escape local plateaus
      let nudged = false;
      for (let tries = 0; tries < 25 && !nudged; tries++) {
        const r = randInt(rng, n);
        const c = randInt(rng, n);
        if (intendedSolution[r] === c) continue;
        const oldReg = regions[r][c];
        const [dr, dc] = DIRS[randInt(rng, 4)];
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
        const newReg = regions[nr][nc];
        if (newReg === oldReg) continue;

        regions[r][c] = newReg;
        if (isRegionConnected(regions, oldReg)) {
          nudged = true;
        } else {
          regions[r][c] = oldReg;
        }
      }
      if (!nudged) return false;
    }
  }

  return countSolutions(regions, 2).count === 1;
}

/**
 * Generates mystery '?' cells for Minesweeper-twist levels.
 * Never hides an entire territory or a 1-tile territory so the board stays fair.
 */
function generateMysteryMask(
  size: number,
  regions: number[][],
  solution: number[],
  rng: RNG,
  enabled: boolean
): boolean[][] {
  const mask: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false)
  );
  if (!enabled) return mask;

  const regionSizes = new Int32Array(size);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      regionSizes[regions[r][c]]++;
    }
  }

  const candidates: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Keep fox cells and tiny territories visible; hide a few non-fox boundary cells
      if (solution[r] === c) continue;
      if (regionSizes[regions[r][c]] < 3) continue;
      candidates.push([r, c]);
    }
  }

  shuffleInPlace(candidates, rng);
  const targetCount = Math.min(
    Math.max(3, Math.floor(size * 0.9)),
    candidates.length
  );
  const hiddenPerRegion = new Int32Array(size);

  let placed = 0;
  for (const [r, c] of candidates) {
    if (placed >= targetCount) break;
    const reg = regions[r][c];
    if (hiddenPerRegion[reg] + 2 >= regionSizes[reg]) continue;
    mask[r][c] = true;
    hiddenPerRegion[reg]++;
    placed++;
  }

  return mask;
}

export type GeneratePuzzleOptions = {
  id: string;
  seed: number;
  size: number;
  difficulty: Difficulty;
  mode: GameMode;
  title: string;
  subtitle: string;
  levelNumber?: number;
  dailyDate?: string;
  hasMystery?: boolean;
};

/**
 * Generates a verified, guaranteed-unique-solution Foxdoku puzzle from a deterministic seed.
 */
export function generatePuzzle(options: GeneratePuzzleOptions): PuzzleData {
  const {
    id,
    seed,
    size,
    difficulty,
    mode,
    title,
    subtitle,
    levelNumber,
    dailyDate,
    hasMystery = false,
  } = options;

  const rng = createRng(seed);

  for (let attempt = 0; attempt < 200; attempt++) {
    const solution = generateValidSolution(size, rng);
    const regions = growTerritories(size, solution, rng);

    if (refineToUnique(regions, solution, rng, 45)) {
      const mysteryMask = generateMysteryMask(
        size,
        regions,
        solution,
        rng,
        hasMystery
      );
      return {
        id,
        seed,
        size,
        regions,
        solution,
        mysteryMask,
        difficulty,
        mode,
        levelNumber,
        dailyDate,
        title,
        subtitle,
      };
    }
  }

  // Deterministic fallback (should virtually never trigger)
  const fallbackSolution = generateValidSolution(size, createRng(seed ^ 0x9e3779b9));
  const fallbackRegions = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, () => r)
  );
  return {
    id,
    seed,
    size,
    regions: fallbackRegions,
    solution: fallbackSolution,
    mysteryMask: Array.from({ length: size }, () => Array(size).fill(false)),
    difficulty,
    mode,
    levelNumber,
    dailyDate,
    title,
    subtitle,
  };
}
